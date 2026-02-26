/**
 * 安全工具模块
 *
 * 提供密码哈希、CSRF token 管理等安全相关功能
 * 使用浏览器原生 Web Crypto API，无需额外依赖
 */

/**
 * 使用 SHA-256 对密码进行哈希处理
 * 前端哈希的目的是避免明文密码在网络传输中暴露
 * 注意：真正的安全需要后端使用 bcrypt/scrypt 等加盐哈希
 *
 * @param {string} password - 明文密码
 * @returns {Promise<string>} 十六进制格式的 SHA-256 哈希值
 */
export async function hashPassword(password) {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * 生成 CSRF Token
 * 使用 crypto.getRandomValues 生成密码学安全的随机 token
 *
 * @returns {string} 32 字节的十六进制 CSRF token
 */
export function generateCsrfToken() {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('')
}

/**
 * 获取或创建 CSRF Token
 * 优先从 sessionStorage 读取，不存在则生成新的
 *
 * @returns {string} CSRF token
 */
export function getCsrfToken() {
  let token = sessionStorage.getItem('csrf_token')
  if (!token) {
    token = generateCsrfToken()
    sessionStorage.setItem('csrf_token', token)
  }
  return token
}

/**
 * 验证文件类型是否合法（通过文件头魔数校验）
 * 比单纯检查扩展名更安全，可防止伪造文件类型
 *
 * @param {File} file - 待验证的文件对象
 * @param {string[]} allowedTypes - 允许的 MIME 类型列表
 * @returns {Promise<boolean>} 文件类型是否合法
 */
export async function validateFileType(file, allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']) {
  // 先检查 MIME 类型
  if (!allowedTypes.includes(file.type)) {
    return false
  }

  // 读取文件头部字节，校验魔数（magic number）
  const header = await readFileHeader(file, 12)

  // JPEG: FF D8 FF
  if (header[0] === 0xFF && header[1] === 0xD8 && header[2] === 0xFF) return true
  // PNG: 89 50 4E 47
  if (header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4E && header[3] === 0x47) return true
  // GIF: 47 49 46 38
  if (header[0] === 0x47 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x38) return true
  // WebP: 52 49 46 46 ... 57 45 42 50 (RIFF....WEBP)
  if (header[0] === 0x52 && header[1] === 0x49 && header[2] === 0x46 && header[3] === 0x46 &&
      header[8] === 0x57 && header[9] === 0x45 && header[10] === 0x42 && header[11] === 0x50) return true

  return false
}

/**
 * 读取文件头部指定字节数
 * @param {File} file - 文件对象
 * @param {number} bytes - 读取字节数
 * @returns {Promise<Uint8Array>} 文件头部字节数组
 */
function readFileHeader(file, bytes) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Uint8Array(reader.result))
    reader.onerror = reject
    reader.readAsArrayBuffer(file.slice(0, bytes))
  })
}

/**
 * 验证文件大小是否在限制范围内
 * @param {File} file - 文件对象
 * @param {number} maxSizeMB - 最大文件大小（MB）
 * @returns {boolean} 是否在限制范围内
 */
export function validateFileSize(file, maxSizeMB = 2) {
  return file.size <= maxSizeMB * 1024 * 1024
}
