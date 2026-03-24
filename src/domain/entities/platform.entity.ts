import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm'
import { Campaign } from './campaign.entity'
import { AdvertiserEntity } from './advertiser.entity'
import { Type } from './type.entity'

@Entity('platform')
export class Platform {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  name: string

  @Column({ select: false })
  order: number

  @Column({ nullable: false, type: 'boolean', name:'is_active' })
  isActive: boolean

  @OneToMany(() => Campaign, (campaign) => campaign.platform)
  campaigns: Campaign[]

  @OneToMany(() => AdvertiserEntity, (advertiser) => advertiser.platform)
  advertisers: AdvertiserEntity[]

  @ManyToMany(() => Type, (type) => type.platforms)
  @JoinTable({
    name: 'reports_platform_type',
    joinColumn: {
      name: 'platform_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: {
      name: 'type_id',
      referencedColumnName: 'id',
    },
  })
  types: Type[]
}
