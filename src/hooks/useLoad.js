import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api.js';

function useLoad(url, deps=[]) {
  const [data,setData]=useState(null); const [loading,setLoading]=useState(true); const [error,setError]=useState('');
  const refresh=useCallback(async()=>{setLoading(true);setError('');try{const result=await api.get(url);setData(result.data.data);}catch(err){setError(errorMessage(err));}finally{setLoading(false);}},[url,...deps]);
  useEffect(()=>{refresh();},[refresh]);
  return {data,loading,error,refresh,setData};
}

export { useLoad };
