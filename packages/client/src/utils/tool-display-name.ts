/**
 * 工具函数名 → 中文显示名。
 *
 * 只做“展示层翻译”：原始函数名永远是唯一标识，任何地方需要真实名字（复制、日志、
 * 排查、调试）都用原始值。这里返回的字符串只用于聊天区给人看的标签。
 *
 * 规则：
 * 1. 非中文语言环境一律返回原始函数名，不做任何改写。
 * 2. 先剥掉 MCP 前缀（`mcp__server__`、`ekko-studio-xxx_`），再查字典。
 * 3. 字典里没有的工具原样返回，绝不做机械拆词或猜测翻译。
 */

interface ToolLabel {
  /** 简体中文 */
  zh: string
  /** 繁体中文，缺省时沿用 zh */
  tw?: string
}

const TOOL_LABELS: Record<string, ToolLabel> = {
  // —— 终端 / 代码执行 ——
  terminal_exec: { zh: '执行终端命令', tw: '執行終端命令' },
  terminal: { zh: '终端命令', tw: '終端命令' },
  run_command: { zh: '运行命令', tw: '執行命令' },
  bash: { zh: '运行 Shell 命令', tw: '執行 Shell 命令' },
  code_exec: { zh: '执行代码', tw: '執行代碼' },
  execute_code: { zh: '执行脚本', tw: '執行腳本' },
  exec_operation: { zh: '执行操作', tw: '執行操作' },
  get_exec_history: { zh: '读取执行历史', tw: '讀取執行歷史' },
  process_manage: { zh: '管理后台进程', tw: '管理後台進程' },

  // —— 文件 ——
  write_file: { zh: '写入文件', tw: '寫入文件' },
  write: { zh: '写入文件', tw: '寫入文件' },
  read_file: { zh: '读取文件', tw: '讀取文件' },
  read: { zh: '读取文件', tw: '讀取文件' },
  read_local_file: { zh: '读取本地文件', tw: '讀取本地文件' },
  patch: { zh: '修改文件', tw: '修改文件' },
  search_files: { zh: '搜索文件', tw: '搜尋文件' },
  list_local_files: { zh: '列出本地文件', tw: '列出本地文件' },
  list_directory: { zh: '列出目录', tw: '列出目錄' },
  get_file_contents: { zh: '读取文件内容', tw: '讀取文件內容' },
  get_file_transfer: { zh: '传输文件', tw: '傳輸文件' },
  pull_file_from_device: { zh: '从设备取回文件', tw: '從設備取回文件' },

  // —— 任务 / 计划 ——
  update_plan: { zh: '更新任务计划', tw: '更新任務計劃' },
  ekko_studio_update_plan: { zh: '更新任务计划', tw: '更新任務計劃' },
  update_session_tasks: { zh: '更新会话任务', tw: '更新會話任務' },
  ekko_studio_update_session_tasks: { zh: '更新会话任务', tw: '更新會話任務' },
  list_session_tasks: { zh: '读取会话任务', tw: '讀取會話任務' },
  ekko_studio_list_session_tasks: { zh: '读取会话任务', tw: '讀取會話任務' },
  task_create: { zh: '创建任务', tw: '建立任務' },
  task_cancel: { zh: '取消任务', tw: '取消任務' },
  task_status: { zh: '查询任务状态', tw: '查詢任務狀態' },
  task_list: { zh: '列出任务', tw: '列出任務' },

  // —— 技能 / 记忆 ——
  skill_view: { zh: '查看技能', tw: '查看技能' },
  skill_list: { zh: '列出技能', tw: '列出技能' },
  skills_list: { zh: '列出技能', tw: '列出技能' },
  skill_manage: { zh: '维护技能', tw: '維護技能' },
  lanvia_skill_list: { zh: '列出技能', tw: '列出技能' },
  lanvia_skill_read: { zh: '读取技能', tw: '讀取技能' },
  memory: { zh: '记忆操作', tw: '記憶操作' },
  memory_search: { zh: '搜索记忆', tw: '搜尋記憶' },
  memory_write: { zh: '写入记忆', tw: '寫入記憶' },
  memory_get: { zh: '读取记忆', tw: '讀取記憶' },
  memory_forget: { zh: '删除记忆', tw: '刪除記憶' },

  // —— Ekko Studio ——
  ekko_studio_api_request: { zh: '调用 Studio 接口', tw: '呼叫 Studio 介面' },
  ekko_studio_api_openapi_get: { zh: '读取 Studio 接口文档', tw: '讀取 Studio 介面文件' },
  ekko_studio_use_toolset: { zh: '调用 Studio 工具集', tw: '呼叫 Studio 工具集' },
  ekko_studio_browser_toolset: { zh: '操作 Studio 浏览器', tw: '操作 Studio 瀏覽器' },
  ekko_studio_clarify: { zh: '向用户确认', tw: '向使用者確認' },
  ekko_diagnostics: { zh: '运行自检', tw: '執行自檢' },
  ekko_database_schema: { zh: '读取数据库结构', tw: '讀取資料庫結構' },

  // —— 浏览器 ——
  browser_exec: { zh: '操作浏览器', tw: '操作瀏覽器' },
  browser_navigate: { zh: '打开网页', tw: '開啟網頁' },
  browser_console: { zh: '读取控制台输出', tw: '讀取主控台輸出' },
  browser_vision: { zh: '浏览器截图识别', tw: '瀏覽器截圖識別' },
  browser_type: { zh: '在页面输入', tw: '在頁面輸入' },
  web_search: { zh: '联网搜索', tw: '聯網搜尋' },
  websearch: { zh: '联网搜索', tw: '聯網搜尋' },
  web_extract: { zh: '读取网页内容', tw: '讀取網頁內容' },
  webfetch: { zh: '读取网页', tw: '讀取網頁' },

  // —— 屏幕 / 桌面 ——
  screenshot: { zh: '截取屏幕', tw: '截取螢幕' },
  view_image: { zh: '查看图片', tw: '查看圖片' },
  vision_analyze: { zh: '识别图片', tw: '識別圖片' },
  computer_use: { zh: '操作电脑桌面', tw: '操作電腦桌面' },
  mouse_click: { zh: '鼠标点击', tw: '滑鼠點擊' },
  key_press: { zh: '按下按键', tw: '按下按鍵' },
  type_text: { zh: '输入文字', tw: '輸入文字' },
  click_text: { zh: '点击文字', tw: '點擊文字' },
  find_element: { zh: '查找界面元素', tw: '尋找介面元素' },
  read_screen_text: { zh: '读取屏幕文字', tw: '讀取螢幕文字' },
  get_ui_state: { zh: '读取界面状态', tw: '讀取介面狀態' },
  get_screen_size: { zh: '读取屏幕尺寸', tw: '讀取螢幕尺寸' },
  get_window_list: { zh: '列出窗口', tw: '列出視窗' },
  wait_for_screen_change: { zh: '等待屏幕变化', tw: '等待螢幕變化' },

  // —— 运行时 / 设备 ——
  runtime_status: { zh: '运行时状态', tw: '執行時狀態' },
  runtime_capabilities: { zh: '读取运行时能力', tw: '讀取執行時能力' },
  runtime_provider_capabilities: { zh: '读取运行时能力', tw: '讀取執行時能力' },
  runtime_provider_execute: { zh: '执行运行时操作', tw: '執行執行時操作' },
  runtime_node_state: { zh: '读取节点状态', tw: '讀取節點狀態' },
  runtime_device_list: { zh: '列出设备', tw: '列出設備' },
  runtime_device_status: { zh: '查询设备状态', tw: '查詢設備狀態' },
  list_devices: { zh: '列出设备', tw: '列出設備' },
  windows_devices: { zh: '列出 Windows 设备', tw: '列出 Windows 設備' },
  windows_device_status: { zh: 'Windows 设备状态', tw: 'Windows 設備狀態' },
  windows_runtime_state: { zh: 'Windows 运行时状态', tw: 'Windows 執行時狀態' },
  windows_capabilities: { zh: '读取 Windows 能力', tw: '讀取 Windows 能力' },
  windows_execute: { zh: '在 Windows 上执行', tw: '在 Windows 上執行' },
  lanvia_core_health: { zh: '检查核心服务', tw: '檢查核心服務' },

  // —— 发布 / 工程 ——
  release_orchestrator_prepare: { zh: '准备发布', tw: '準備發布' },
  release_orchestrator_execute: { zh: '执行发布', tw: '執行發布' },
  release_orchestrator_status: { zh: '发布状态', tw: '發布狀態' },
  release_orchestrator_validate: { zh: '校验发布', tw: '校驗發布' },
  release_orchestrator_evidence_get: { zh: '读取发布凭证', tw: '讀取發布憑證' },
  release_orchestrator_candidates: { zh: '列出候选版本', tw: '列出候選版本' },
  release_orchestrator_incoming_list: { zh: '列出待收版本', tw: '列出待收版本' },
  release_orchestrator_incoming_stage: { zh: '暂存待收版本', tw: '暫存待收版本' },
  release_orchestrator_incoming_promote_custom: { zh: '收录自定义版本', tw: '收錄自訂版本' },
  manager_status: { zh: '工程管理状态', tw: '工程管理狀態' },
  manager_project_list: { zh: '列出工程', tw: '列出工程' },

  // —— 会话 / 协作 ——
  session_search: { zh: '搜索历史会话', tw: '搜尋歷史會話' },
  clarify: { zh: '向用户确认', tw: '向使用者確認' },
  delegate_task: { zh: '派发子任务', tw: '派發子任務' },
  tool_search: { zh: '搜索工具', tw: '搜尋工具' },
  tool_describe: { zh: '查看工具参数', tw: '查看工具參數' },
  tool_call: { zh: '调用工具', tw: '呼叫工具' },
  access_pass_records: { zh: '读取通行记录', tw: '讀取通行紀錄' },
}

/** MCP 服务器前缀：`mcp__ekko_studio_api__foo` / `ekko-studio-api_foo`。 */
const MCP_PREFIX = /^(?:mcp__[a-z0-9_-]+__|ekko-studio[a-z-]*_)/i

export function normalizeToolName(raw: string): string {
  return raw.trim().replace(MCP_PREFIX, '')
}

export function isChineseLocale(locale?: string | null): boolean {
  return typeof locale === 'string' && /^zh\b/i.test(locale.replace('_', '-'))
}

function isTraditional(locale?: string | null): boolean {
  if (typeof locale !== 'string') return false
  const normalized = locale.replace('_', '-').toLowerCase()
  return normalized === 'zh-tw' || normalized === 'zh-hk' || normalized === 'zh-hant'
}

/**
 * 返回聊天区展示用的工具名。中文环境查字典，查不到或非中文环境返回原始名。
 */
export function toolDisplayName(raw?: string | null, locale?: string | null): string {
  const name = typeof raw === 'string' ? raw.trim() : ''
  if (!name) return ''
  if (!isChineseLocale(locale)) return name
  const label = TOOL_LABELS[normalizeToolName(name)]
  if (!label) return name
  return isTraditional(locale) ? (label.tw ?? label.zh) : label.zh
}

/** 有中文显示名时返回它，否则返回空串（用于决定是否挂 tooltip）。 */
export function toolDisplayAlias(raw?: string | null, locale?: string | null): string {
  const name = typeof raw === 'string' ? raw.trim() : ''
  if (!name) return ''
  const display = toolDisplayName(name, locale)
  return display === name ? '' : display
}
