import {Table, Column, Model, DataType, ForeignKey, BelongsTo, PrimaryKey, AutoIncrement, AllowNull, Default, Index } from 'sequelize-typescript'

import { UserPg } from './User.pg'


@Table({ 
    tableName: 'notifications',
    timestamps: true,
    underscored: true,
    indexes: [
        { name: 'idx_notifications_user_id', fields: ['user_id'] },
        { name: 'idx_notifications_is_read', fields: ['is_read'] },
    ],
})

export class NotificationPg extends Model {
    
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id!: number;

    @ForeignKey(() => UserPg)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    userId!: number;

    @BelongsTo(() => UserPg)
    user!: UserPg;

    @AllowNull(false)
    @Column(DataType.STRING)
    type!: string;

    @AllowNull(false)
    @Column(DataType.STRING)
    title!: string;

    @AllowNull(false)
    @Column(DataType.TEXT)
    message!: string;

    @AllowNull(true)
    @Column(DataType.STRING)
    link?: string;

    @Default(false)
    @Column(DataType.BOOLEAN)
    isRead!: boolean;

    
}