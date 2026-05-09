import { Server, Socket } from 'socket.io';
import { PresenceService } from '../presence/presence.service';
export declare class CallGateway {
    private presenceService;
    server: Server;
    private readonly logger;
    private activeCalls;
    constructor(presenceService: PresenceService);
    handleInitiate(client: Socket, data: {
        targetUserId: string;
        callType: 'audio' | 'video';
    }): Promise<void>;
    handleAccept(client: Socket, data: {
        callId: string;
    }): Promise<void>;
    handleDecline(client: Socket, data: {
        callId: string;
    }): Promise<void>;
    handleEnd(client: Socket, data: {
        callId: string;
    }): Promise<void>;
    handleOffer(client: Socket, data: {
        callId: string;
        sdp: RTCSessionDescriptionInit;
    }): Promise<void>;
    handleAnswer(client: Socket, data: {
        callId: string;
        sdp: RTCSessionDescriptionInit;
    }): Promise<void>;
    handleIce(client: Socket, data: {
        callId: string;
        candidate: RTCIceCandidateInit;
    }): Promise<void>;
}
