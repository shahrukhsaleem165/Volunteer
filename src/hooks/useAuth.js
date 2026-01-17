import { useContext } from 'react'
import { AuthContext } from '../context/authInstance'

export function useAuth() {
  return useContext(AuthContext)
}
