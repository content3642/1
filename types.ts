
export interface Member {
  id: string;
  name: string;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
}

export interface Assignment {
  memberId: string;
  roleId: string;
}

export interface AIRecommendationResponse {
  roles: {
    name: string;
    description: string;
  }[];
}
