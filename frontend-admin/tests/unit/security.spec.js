/**
 * 安全工具模块单元测试
 * 覆盖：密码哈希、CSRF token 生成、文件验证
 */

// jsdom 环境缺少 TextEncoder，需要 polyfill
const { TextEncoder } = require('util')
global.TextEncoder = TextEncoder

// mock crypto.subtle（jsdom 不支持 Web Crypto API）
const mockDigest = jest.fn()
const mockGetRandomValues = jest.fn(arr => {
  for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256)
  return arr
})

Object.defineProperty(global, 'crypto', {
  value: {
    subtle: { digest: mockDigest },
    getRandomValues: mockGetRandomValues
  }
})

// mock sessionStorage
const sessionStorageMock = (() => {
  let store = {}
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => { store[key] = value }),
    removeItem: jest.fn(key => { delete store[key] }),
    clear: jest.fn(() => { store = {} })
  }
})()
Object.defineProperty(window, 'sessionStorage', { value: sessionStorageMock })

const { hashPassword, generateCsrfToken, getCsrfToken, validateFileSize } = require('@/utils/security')

describe('安全工具 - hashPassword', () => {
  test('应调用 crypto.subtle.digest 进行 SHA-256 哈希', async () => {
    // 模拟 SHA-256 返回值
    const fakeHash = new Uint8Array([0x5e, 0x88, 0x48, 0x98, 0xda, 0x28, 0x04, 0x71])
    mockDigest.mockResolvedValueOnce(fakeHash.buffer)

    const result = await hashPassword('123456')
    expect(mockDigest).toHaveBeenCalledTimes(1)
    expect(mockDigest.mock.calls[0][0]).toBe('SHA-256')
    expect(typeof result).toBe('string')
    // 验证十六进制格式
    expect(result).toMatch(/^[0-9a-f]+$/)
    expect(result).toBe('5e884898da280471')
  })

  test('相同密码应产生相同哈希', async () => {
    const hash = new Uint8Array([0xab, 0xcd])
    mockDigest.mockResolvedValue(hash.buffer)

    const r1 = await hashPassword('test')
    const r2 = await hashPassword('test')
    expect(r1).toBe(r2)
  })
})

describe('安全工具 - CSRF Token', () => {
  beforeEach(() => {
    sessionStorageMock.clear()
  })

  test('generateCsrfToken 应生成 64 字符的十六进制字符串', () => {
    const token = generateCsrfToken()
    expect(token).toHaveLength(64)
    expect(token).toMatch(/^[0-9a-f]+$/)
  })

  test('getCsrfToken 首次调用应生成并存储 token', () => {
    const token = getCsrfToken()
    expect(token).toHaveLength(64)
    expect(sessionStorageMock.setItem).toHaveBeenCalledWith('csrf_token', token)
  })

  test('getCsrfToken 再次调用应返回已存储的 token', () => {
    const first = getCsrfToken()
    const second = getCsrfToken()
    // sessionStorage mock 会返回已存储的值
    expect(sessionStorageMock.getItem).toHaveBeenCalledWith('csrf_token')
  })
})

describe('安全工具 - validateFileSize', () => {
  test('小于限制的文件应通过', () => {
    const file = { size: 1 * 1024 * 1024 } // 1MB
    expect(validateFileSize(file, 2)).toBe(true)
  })

  test('等于限制的文件应通过', () => {
    const file = { size: 2 * 1024 * 1024 } // 2MB
    expect(validateFileSize(file, 2)).toBe(true)
  })

  test('超过限制的文件应不通过', () => {
    const file = { size: 3 * 1024 * 1024 } // 3MB
    expect(validateFileSize(file, 2)).toBe(false)
  })

  test('默认限制为 2MB', () => {
    const file = { size: 2.5 * 1024 * 1024 }
    expect(validateFileSize(file)).toBe(false)
  })
})
