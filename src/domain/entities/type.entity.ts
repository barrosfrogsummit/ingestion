import { Entity, Column, PrimaryGeneratedColumn, OneToMany, ManyToMany } from 'typeorm';
import { Campaign } from './campaign.entity';
import { Platform } from './platform.entity';

@Entity('type')
export class Type {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  name: string

  @OneToMany(() => Campaign, (campaign) => campaign.type)
  campaigns: Campaign[]

  @ManyToMany(() => Platform, (platform) => platform.types) 
  platforms: Platform[]
}
