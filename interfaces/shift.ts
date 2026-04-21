import { IPublicUser } from "./user";

export interface IShift {
    id: string,
    userId: string,
    startTime: Date,
    endTime: Date | null,
    cashStart: number,
    cashEnd: number | null,
    updatedAt: Date,
    createdAt: Date,
}

export interface IShiftDetail {
    id: string,
    userId: string,
    user: IPublicUser,
    startTime: Date,
    endTime: Date | null,
    cashStart: number,
    cashEnd: number | null,
    updatedAt: Date,
    createdAt: Date,
}

export interface IShiftCheckIn {
    userId: string,
    cashStart: number,
}

export interface IShiftCheckOut {
    cashEnd: number,
}

export interface IShiftQuery {
    userId?: string,
    startTime?: Date,
    endTime?: Date,
}
