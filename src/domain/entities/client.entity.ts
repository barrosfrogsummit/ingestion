import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';
import { Campaign } from './campaign.entity';

@Entity('client')
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'name' })
  name: string;

  @Column({ name: 'hash' })
  hash: string;

  @Column({ name: 'url' })
  url: string;

  @Column({ name: 'api_access', default: false })
  apiAccess: boolean;

  @Column({ name: 'email', default: null })
  email: string;

  @Column({ name: 'create_by_user_id', nullable: true })
  createByUserId: number;

  @Column({ name: 'photo_url', default: null })
  photoUrl: string;

  @Column({ name: 'show_photo', default: false })
  showPhoto: boolean;

  @Column({ name: 'created_at' })
  createdAt: Date;

  @Column({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'is_deleted', default: false })
  isDeleted: boolean;

  @OneToMany(() => Campaign, (campaign) => campaign.client)
  campaigns: Campaign[];
}
