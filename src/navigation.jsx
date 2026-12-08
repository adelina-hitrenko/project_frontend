import { createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";

export const RefreshContext = createContext(() => {});
export function useRouter() {
  const navigate = useNavigate();
  const refresh = useContext(RefreshContext);
  return { push: navigate, refresh };
}
