// @vitest-environment jsdom
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useChatStore } from '@/stores/hermes/chat'

const api = vi.hoisted(() => ({ start:vi.fn(), resume:vi.fn(), register:vi.fn(), bell:vi.fn() }))
vi.mock('@/api/studio/sessions', () => ({
  archiveSession:vi.fn(),deleteSession:vi.fn(),deleteSessionMessages:vi.fn(),fetchSessionMessagesPage:vi.fn(),fetchSessions:vi.fn(),
  fetchWorkspaceRunChangeFile:vi.fn(),setSessionModel:vi.fn(),setSessionPushEnabled:vi.fn(),setSessionReasoningEffort:vi.fn(),
}))
vi.mock('@/api/studio/chat', () => ({
  startRunViaSocket:api.start,resumeSession:api.resume,registerSessionHandlers:api.register,unregisterSessionHandlers:vi.fn(),
  onUnobservedRunStarted:vi.fn(()=>vi.fn()),getChatRunSocket:vi.fn(()=>({emit:vi.fn()})),
  respondToolApproval:vi.fn(),respondClarify:vi.fn(),onPeerUserMessage:vi.fn(()=>vi.fn()),onPersonUpdated:vi.fn(()=>vi.fn()),onSessionCommand:vi.fn(()=>vi.fn()),
  onSessionTitleUpdated:vi.fn(()=>vi.fn()),onSessionWorkspaceUpdated:vi.fn(()=>vi.fn()),onSessionSettingsUpdated:vi.fn(()=>vi.fn()),onRunUsageUpdated:vi.fn(()=>vi.fn()),
}))
vi.mock('@/api/client',()=>({getActiveProfileName:()=> 'default',hasApiKey:()=>false}))
vi.mock('@/api/studio/background-status',()=>({observeBackgroundStatus:()=>vi.fn()}))
vi.mock('@/stores/hermes/app',()=>({useAppStore:()=>({waitForModelsForRun:async()=>{},selectedModel:'fixture',selectedProvider:'fixture',profileModelGroups:[],modelGroups:[]})}))
vi.mock('@/stores/hermes/profiles',()=>({useProfilesStore:()=>({activeProfileName:'default'})}))
vi.mock('@/stores/hermes/settings',()=>({useSettingsStore:()=>({display:{bell_on_complete:true,notify_on_complete:false}})}))
vi.mock('@/utils/completion-sound',()=>({primeCompletionSound:vi.fn(),playCompletionSound:api.bell}))
vi.mock('@/utils/completion-notification',()=>({showCompletionNotification:vi.fn()}))
vi.mock('@/composables/useComputerUsePermissionPrompt',()=>({notifyComputerUseStarted:vi.fn()}))

const sid='person-main-wait-reply'
let store: ReturnType<typeof useChatStore>
beforeEach(()=>{
  vi.clearAllMocks();localStorage.clear();setActivePinia(createPinia())
  vi.stubGlobal('fetch',vi.fn(()=>{throw new Error('Unexpected network request')}))
  store=useChatStore()
  const session:any={id:sid,title:'Fixture',profile:'default',source:'builtin_agent',agent:'ekko-agent',agentPreset:'person',messages:[],createdAt:1,updatedAt:1,messagesLoaded:true,messageCount:1}
  store.sessions=[session];store.activeSession=session;store.activeSessionId=sid
  api.start.mockReturnValue({abort:vi.fn()})
})
afterEach(()=>{store.$dispose();vi.unstubAllGlobals()})
const event=(name:string,extra:Record<string,unknown>={})=>({event:name,session_id:sid,run_id:'dispatch',...extra})
const errors=()=>store.messages.filter(message=>message.role==='system'&&message.content.startsWith('Error:'))

async function listen(mode:'direct'|'resumed') {
  if(mode==='direct') {
    await store.sendMessage('研究后汇报')
    expect(api.start).toHaveBeenCalledTimes(1)
    return api.start.mock.calls[0][1] as (data:any)=>void
  }
  api.resume.mockImplementation((_id:any,callback:any)=>callback({session_id:sid,messages:[],messageTotal:0,isWorking:true,events:[]}))
  await store.switchSession(sid)
  const handlers=api.register.mock.calls.at(-1)![1]
  return (data:any)=>({
    'run.started':handlers.onRunStarted,
    'run.completed':handlers.onRunCompleted,
    'message.delta':handlers.onMessageDelta,
    'reasoning.delta':handlers.onReasoningDelta,
    'message.interim':handlers.onMessageInterim,
  })[data.event as 'run.started'](data)
}


it.each(['direct','resumed'] as const)('preserves run marker on streamed assistant messages (%s)',async mode=>{
  const onEvent=await listen(mode)
  onEvent(event('run.started',{run_marker:'run-1'}))
  onEvent({event:'reasoning.delta',session_id:sid,delta:'thinking'})
  onEvent({event:'message.delta',session_id:sid,delta:'answer'})
  expect(store.messages.filter(m=>m.role==='assistant')).toMatchObject([{reasoning:'thinking',content:'answer',runMarker:'run-1'}])
})

it.each(['direct','resumed'] as const)('fills only the active message when a marker arrives late (%s)',async mode=>{
  const onEvent=await listen(mode)
  store.activeSession!.messages.push({id:'history',role:'assistant',content:'old',timestamp:1,runMarker:'old-run'})
  onEvent({event:'run.started',session_id:sid})
  onEvent({event:'message.delta',session_id:sid,delta:'hello'})
  onEvent({event:'message.delta',session_id:sid,run_marker:'new-run',delta:' world'})
  expect(store.messages.filter(m=>m.role==='assistant').map(m=>[m.content,m.runMarker])).toEqual([['old','old-run'],['hello world','new-run']])
})

it.each(['direct','resumed'] as const)('marks interim and completion-only messages (%s)',async mode=>{
  const onEvent=await listen(mode)
  onEvent(event('run.started',{run_marker:'run-1'}))
  onEvent({event:'message.interim',session_id:sid,text:'interim'})
  onEvent({event:'run.completed',session_id:sid,output:'final',background_pending:1})
  expect(store.messages.filter(m=>m.role==='assistant').map(m=>[m.content,m.runMarker])).toEqual([['interim','run-1']])
})

it.each(['direct','resumed'] as const)('marks completion-only output (%s)',async mode=>{
  const onEvent=await listen(mode)
  onEvent(event('run.started',{run_marker:'run-1'}))
  onEvent({event:'message.delta',session_id:sid,delta:'final'})
  onEvent({event:'run.completed',session_id:sid,output:'final',background_pending:1})
  expect(store.messages.filter(m=>m.role==='assistant')).toMatchObject([{content:'final',runMarker:'run-1',isStreaming:false}])
})

it('continues a matching assistant after reconnect without changing older messages',async()=>{
  const onEvent=await listen('direct')
  onEvent(event('run.started',{run_marker:'run-1'}))
  onEvent({event:'message.delta',session_id:sid,delta:'first'})
  const reconnect=api.start.mock.calls[0].find((arg:any)=>arg?.onReconnectResume).onReconnectResume
  reconnect({session_id:sid,isWorking:true,messages:[
    {id:1,role:'assistant',content:'old',timestamp:1,finish_reason:'stop',run_marker:'old-run'},
    {id:2,role:'assistant',content:'first',timestamp:2,finish_reason:null,run_marker:'run-1'},
  ],events:[]})
  onEvent({event:'message.delta',session_id:sid,delta:' second'})
  expect(store.messages.filter(m=>m.role==='assistant').map(m=>[m.content,m.runMarker])).toEqual([['old','old-run'],['first second','run-1']])
})
