import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api'

export default function useApiData(path, initialValue) {
  const [data, setData] = useState(initialValue)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await apiRequest(path)
      if (!Object.prototype.hasOwnProperty.call(result, 'data')) {
        throw new Error(`The API did not return data for ${path}.`)
      }
      setData(result.data)
      return result.data
    } catch (requestError) {
      setError(requestError.message)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [path])

  useEffect(() => {
    reload().catch(() => {})
  }, [reload])

  return { data, setData, loading, error, reload }
}
