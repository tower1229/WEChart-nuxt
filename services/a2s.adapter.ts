/* eslint-disable */
import { RequestFunctionArgs } from './a2s.types'
import qs from 'qs'
import { useUserStore } from '@/stores'

export interface BaseResponse<T = any> {
  status: number
  data: T
}

function getHeaders(): any {
  const userStore = useUserStore()
  return Object.assign(
    userStore.token
      ? {
          Authorization: userStore.token
        }
      : {},
    {
      'Accept-Encoding': 'gzip,deflate,compress'
    }
  )
}
function onErrorHandler(
  error: any,
  skipMessage = false,
  url?: string
): {
  error: true
  data: null
  message?: string
  code?: number
} {
  let msg = `${error?.message || 'Something is wrong, please try again later.'}(${
    process.client
  }): ${url}` //error.message ?? 'Error occured'
  if (error?.message === 'canceled') {
    skipMessage = true
  }

  if (!skipMessage) {
    console.error(msg)
  }
  return {
    error: true,
    data: null,
    message: msg,
    code: error?.response?.data?.code
  } as const
}
// different keys for different types
export async function requestAdapter<T = any>(
  args: RequestFunctionArgs & {
    skipMessage?: boolean
  }
): Promise<ResponseObject<T>> {
  const { url, method, query, body, server, signal } = args
  const queryString =
    query && Object.keys(query).length > 0
      ? '?' + qs.stringify(query, { arrayFormat: 'brackets' })
      : ''
  const baseURL = process.client ? '/api' : `https://${import.meta.env.VITE_HOST}/api`
  // const baseURL = `https://${import.meta.env.VITE_HOST}/api`
  try {
    const { data } = await useAsyncData(
      `${url}${queryString}`,
      () =>
        $fetch(url + queryString, {
          method,
          baseURL,
          body,
          headers: getHeaders(),
          signal
        }),
      {
        server
      }
    )

    if (data.value) {
      return {
        error: false,
        data: data.value as T
      }
    } else {
      return onErrorHandler(
        new Error(
          `requestAdapter got error data with: ${JSON.stringify(data.value)}, ${url + queryString}`
        ),
        query?.skipMessage as boolean,
        baseURL + url + queryString
      )
    }
  } catch (error) {
    return onErrorHandler(error, query?.skipMessage as boolean, baseURL + url + queryString)
  }
}

type ResponseObject<T> =
  | {
      code?: number
      error: true
      data: null
      message?: string
      stack?: string | Error
    }
  | {
      error: false
      data: T
      message?: string
    }

export async function upload(
  file: File,
  onProgress: (percent: number) => void
): Promise<string | undefined> {
  const formData = new FormData()
  formData.append('file', file)
  try {
    const data = await $fetch('/upload', {
      method: 'post',
      body: formData,
      baseURL: '/api',
      responseType: 'json',
      headers: getHeaders(),
      onUploadProgress: (event: any) => {
        const percent = Math.round((event.loaded / event.total) * 100) / 100
        onProgress(percent)
      }
    })
    return (data as any)?.url as string
  } catch (error: any) {
    onErrorHandler(error)
    return undefined
  }
}
