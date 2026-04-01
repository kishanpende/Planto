"use client"

import { useState, useCallback, useRef, useEffect } from "react"

/**
 * Custom hook for safely setting state in components that might unmount
 * @param {any} initialState - Initial state value
 * @returns {Array} - [state, setState] tuple with safe setState
 */
export function useSafeState(initialState) {
  const [state, setState] = useState(initialState)
  const isMounted = useRef(true)

  useEffect(() => {
    return () => {
      isMounted.current = false
    }
  }, [])

  const setSafeState = useCallback((data) => {
    if (isMounted.current) {
      setState(data)
    }
  }, [])

  return [state, setSafeState]
}
