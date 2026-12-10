
import { useMutation} from "@tanstack/react-query";
import { loginApi } from "./api";
import { useAuth } from "@/hooks/useAuth";

export const useLoginMutation = ()=>{
    const  {login} = useAuth();

    return useMutation({
        mutationFn:loginApi,
        onSuccess:(data)=>{
            login(data.user, data.token)
        }
    })
}
