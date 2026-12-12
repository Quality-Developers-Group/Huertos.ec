import { useApiData } from './useApiData'
export function usePlantas({ incluirReferencias = false } = {}) {
  const url = incluirReferencias ? '/api/plantas?incluirReferencias=true' : '/api/plantas'
  const { data, ...state } = useApiData(url)
  return { plantas: data ?? [], ...state }
}
