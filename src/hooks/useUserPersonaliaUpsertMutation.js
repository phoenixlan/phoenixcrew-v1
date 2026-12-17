import { useMutation, useQueryClient } from "@tanstack/react-query";
import { User } from "@phoenixlan/phoenix.js";

export const useUserPersonaliaUpsertMutation = (userUuid) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (personalia) => User.Personalia.upsertPersonalia(userUuid, personalia),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["user", userUuid] });
        },
    });
};
