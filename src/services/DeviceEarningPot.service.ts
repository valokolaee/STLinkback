import { log } from 'console';
import { Model, ModelStatic, Order, Transaction, WhereOptions } from 'sequelize';
import buildWhereClause from '../utils/buildWhereClause';
import serviceResponser from '../utils/serviceResponser.utils';
import DeviceEarningPot, { IDeviceEarningPot } from '../db/models/device-earning-pot.model';
import meLog from '../utils/meLog';
import usersService from './users.service';
import { UserService } from './user.service';

const model: ModelStatic<Model> = DeviceEarningPot


export default () => {

  return {

    async getAll(
      order?: Order

    ) {
      try {

        const items = await model.findAll({ order });

        return serviceResponser({ ok: true, data: items })

      } catch (error) {

        return serviceResponser({ ok: false }, error)

      }
    },

    async getOneByPk(id: number, options?: { transaction?: Transaction; lock?: boolean | Transaction['LOCK'][keyof Transaction['LOCK']] }) {
      try {
        const item = await model.findByPk(id, {
          transaction: options?.transaction,
          lock: options?.lock,
        })

        return serviceResponser({ ok: true, data: item })
      } catch (error) {
        return serviceResponser({ ok: false }, error)
      }
    },
    // async getOne(id: number,) {

    //   try {

    //     const item = await model.findByPk(id)

    //     return serviceResponser({ ok: true, data: item })

    //   } catch (error) {

    //     return serviceResponser({ ok: false }, error)

    //   }

    // },

    async getAllBy<T = any>(foreignKey: WhereOptions<T>, order?: Order, limit?: number,) {

      try {


        foreignKey = buildWhereClause<T>(foreignKey)
        console.log(foreignKey);

        const items = await model.findAll({
          where: { ...foreignKey, softDeleted: 0 },
          order,
          limit,


        });





        return serviceResponser({ ok: true, data: items })

      } catch (error) {

        return serviceResponser({ ok: false }, error)

      }

    },

    async findOne<T = any>(foreignKey: WhereOptions<T>) {

      try {
        const items = await model.findOne({
          where: { ...foreignKey, softDeleted: 0 },
        });

        if (!!!items) {
          return serviceResponser({ ok: false, message: 'No match found' })

        } else {

          return serviceResponser({ ok: true, data: items })
        }

      } catch (error) {

        return serviceResponser({ ok: false }, error)

      }

    },
    async findOrCreate(object: IDeviceEarningPot, transaction?: Transaction) {

      try {

        const [pot, created] = await model.findOrCreate({
          where: { ...object },
          defaults: { ...object },
          transaction,
          nest: true,
          raw: true,
        });

        meLog('created', created, pot)
        
        UserService.updateUser(object.userId!, { affiliatePotId: (pot as IDeviceEarningPot).id })



        return serviceResponser({ ok: true, data: pot })

      } catch (error) {
        log(error)
        return serviceResponser({ ok: false }, error)

      }

    },


    async create(object: IDeviceEarningPot, transaction?: Transaction) {

      try {
        const item = await model.create({ object }, { transaction });



        return serviceResponser({ ok: true, data: item })

      } catch (error) {
        log(error)
        return serviceResponser({ ok: false }, error)

      }

    },

    async update(object: any, transaction?: Transaction) {
      // console.log('object', object);

      try {

        const numOfUpdated = await model.update(object, { where: { id: object.id }, transaction });

        return serviceResponser({ ok: true, data: numOfUpdated })

      } catch (error) {

        return serviceResponser({ ok: false }, error)

      }

    },


    async delete(id: number) {
      try {

        const numberOfDeleted = await this.update({ id, softDeleted: true })

        return numberOfDeleted

      } catch (error) {

        return serviceResponser({ ok: false }, error)

      }

    }

  }

}


// function buildWhereClause<T>(
//   filters: WhereOptions<T>
// ): WhereOptions<T> {
//   const where: Partial<T> = {};

//   Object.keys(filters).forEach((key) => {
//     const value = filters[key as keyof WhereOptions<T>];
//     if (value !== undefined && value !== null) {
//       where[key as keyof T] = value;
//     }
//   });

//   return where as WhereOptions;
// }