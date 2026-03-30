import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Time = bigint;
export interface MediaPost {
    id: number;
    title: string;
    timestamp: Time;
    mediaType: MediaType;
    uploader: string;
    blobReference: ExternalBlob;
}
export enum MediaType {
    video = "video",
    image = "image"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addMediaPost(title: string, uploader: string, mediaType: MediaType, blobReference: ExternalBlob): Promise<number>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteMediaPost(mediaId: number): Promise<void>;
    getAllMediaPosts(): Promise<Array<MediaPost>>;
    getCallerUserRole(): Promise<UserRole>;
    isAdmin(): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    setAdmin(): Promise<void>;
}
