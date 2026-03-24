import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Campaign } from './campaign.entity';

@Entity('objective')
export class Objective {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  @OneToMany((_type) => Campaign, (campaign) => campaign.platform)
  campaigns: Campaign[];
}
