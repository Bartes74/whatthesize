import { sharingApi } from './client';
import type { 
  SecretGiverToken, 
  CreateSecretGiverTokenRequest,
  TrustedCircle,
  TrustedCircleMember,
  CategoryType,
  TokenStatus 
} from '@/types';

export const sharingService = {
  // Secret Giver tokens
  async createSecretGiverToken(data: CreateSecretGiverTokenRequest): Promise<SecretGiverToken> {
    return sharingApi.post<SecretGiverToken>('/secret-giver/tokens', data);
  },

  async getSentTokens(status?: TokenStatus): Promise<SecretGiverToken[]> {
    const params = status ? { status } : undefined;
    return sharingApi.get<SecretGiverToken[]>('/secret-giver/tokens', params);
  },

  async getReceivedRequests(status?: TokenStatus): Promise<SecretGiverToken[]> {
    const params = status ? { status } : undefined;
    return sharingApi.get<SecretGiverToken[]>('/secret-giver/requests', params);
  },

  async respondToRequest(
    tokenId: string, 
    response: 'approve' | 'deny',
    customPermissions?: {
      categories?: CategoryType[];
      expiresIn?: number;
    }
  ): Promise<SecretGiverToken> {
    return sharingApi.post<SecretGiverToken>(`/secret-giver/requests/${tokenId}/respond`, {
      response,
      customPermissions,
    });
  },

  async accessSharedData(tokenCode: string): Promise<{
    sharedData: Record<string, unknown[]>;
    expiresAt: string;
    remainingAccess: number;
  }> {
    return sharingApi.get(`/secret-giver/access/${tokenCode}`);
  },

  // Trusted Circles
  async getTrustedCircles(): Promise<TrustedCircle[]> {
    return sharingApi.get<TrustedCircle[]>('/trusted-circles');
  },

  async createTrustedCircle(data: {
    name: string;
    defaultPermissions?: CategoryType[];
    requireApproval?: boolean;
  }): Promise<TrustedCircle> {
    return sharingApi.post<TrustedCircle>('/trusted-circles', data);
  },

  async inviteMember(
    circleId: string, 
    data: {
      email: string;
      displayName?: string;
      permissions: {
        categories: CategoryType[];
        canView?: boolean;
        canInviteOthers?: boolean;
      };
    }
  ): Promise<TrustedCircleMember> {
    return sharingApi.post<TrustedCircleMember>(`/trusted-circles/${circleId}/members`, data);
  },

  async updateMember(
    circleId: string, 
    memberId: string, 
    data: {
      permissions?: {
        categories?: CategoryType[];
        canView?: boolean;
        canInviteOthers?: boolean;
      };
      status?: 'active' | 'suspended';
    }
  ): Promise<TrustedCircleMember> {
    return sharingApi.put<TrustedCircleMember>(`/trusted-circles/${circleId}/members/${memberId}`, data);
  },

  async removeMember(circleId: string, memberId: string): Promise<void> {
    return sharingApi.delete<void>(`/trusted-circles/${circleId}/members/${memberId}`);
  },
};
