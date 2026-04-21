import { IShiftCheckIn, IShiftCheckOut, IShiftDetail } from "@/interfaces/shift";
import { axiosInstance, endpoints } from "@/utils/axios";

export const checkIn = async (dto: IShiftCheckIn): Promise<string> => {
    const { data } = await axiosInstance.post(endpoints.shift.checkin, dto);
    return data;
}

export const checkOut = async (id: string, dto: IShiftCheckOut): Promise<string> => {
    const { data } = await axiosInstance.post(endpoints.shift.checkout(id), dto);
    return data;
}

export const getCurrentShift = async(): Promise<IShiftDetail | null> => {
    try {
        const { data } = await axiosInstance.get(endpoints.shift.getCurrentShift);
        return data;
    } catch (err: any) {
        return null;
    }

}


