import { IApiResponse } from '@/interfaces/api-response';
import { axiosInstance, endpoints } from '@/utils/axios';

//-------------------------------------------------------------------------------------------

interface LoginParams {
    username: string;
    password: string;
}

interface RegisterParams {
  avatar?: string | null;
  fullName: string | undefined;
  gender?: string | null;
  email: string | null | undefined;
  password: string | undefined;
}

interface LoginResponse  {
    accessToken: string;
}

interface introspectParams {
  token: string
}

interface introspectResponse {
  sub: string;
  role: string;
}

export const login = async (params: LoginParams): Promise<LoginResponse> => {
    console.log(params)
    console.log(endpoints.auth.authenticate)
    const response = await axiosInstance.post(endpoints.auth.authenticate, params);
    console.log(response);

    return response;
}

export const register = async (params: RegisterParams): Promise<IApiResponse<string>> => {
  const response = await axiosInstance.post(endpoints.auth.register, params);
  return response.data;
};

export const introspect = async (params: introspectParams ): Promise<introspectResponse> => {
  const response = await axiosInstance.post(endpoints.auth.introspect, params)
  return response.data.data
}