export interface HeroProfile {
  name: string;
  title: string;
  totalXp: number;
  gold: number;
  createdAt: string;
}

export interface HeroTitle {
  id: string;
  label: string;
  cost: number;
}
