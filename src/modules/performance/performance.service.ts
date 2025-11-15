import mongoose, { Model } from 'mongoose';

import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { pick, sumBy } from 'lodash';

import { CreateObjectiveDto } from './dtos/create-objective.dto';
import { CreateOKRDto } from './dtos/create-okr.dto';

import { UserService } from '../user/user.service';
import { Objective } from './schemas/objective.schema';
import { OKR } from './schemas/okr.schema';
import { Doc } from './schemas/doc.schema';

import { ObjectiveStatus } from '../performance/enums/objective-status.enum';
import { OKRStatus } from '../performance/enums/okr-status.enum';
import { ApiResponse } from '../../core/interfaces/api-response.interface';

import { PaginationQueryDto } from '../../core/dtos/pagination-query.dto';
import { PaginatedDto } from '../../core/dtos/paginated-response.dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class PerformanceService {
  private readonly logger = new Logger(PerformanceService.name);

  constructor(
    @InjectModel(Objective.name) private objectiveModel: Model<Objective>,
    private readonly cloudinaryService: CloudinaryService,
    private readonly userService: UserService,
  ) {}

  async getAllObjectives({ page = 1, limit = 10 }: PaginationQueryDto): Promise<PaginatedDto<Objective>> {
    const offset = (page - 1) * limit;

    const [objectives, total] = await Promise.all([
      this.objectiveModel.find().skip(offset).limit(limit).populate('user', 'firstName lastName designation').sort({ startDate: 1 }).exec(),
      this.objectiveModel.countDocuments(),
    ]);

    return {
      total,
      limit,
      offset,
      pageCount: Math.ceil(total / limit),
      results: objectives,
    };
  }

  async getObjectivesForUser(userId: mongoose.Types.ObjectId, { page = 1, limit = 10 }: PaginationQueryDto): Promise<PaginatedDto<Objective>> {
    const offset = (page - 1) * limit;

    const [objectives, total] = await Promise.all([
      this.objectiveModel
        .find({ user: userId })
        .skip(offset)
        .limit(limit)
        .populate('user', 'firstName lastName designation')
        .sort({ startDate: 1 })
        .exec(),
      this.objectiveModel.countDocuments(),
    ]);

    return {
      total,
      limit,
      offset,
      pageCount: Math.ceil(total / limit),
      results: objectives,
    };
  }

  async createObjective(createObjectiveDto: CreateObjectiveDto): Promise<ApiResponse<Partial<Objective>>> {
    const parsedUserId = new mongoose.Types.ObjectId(createObjectiveDto.userId);
    const user = await this.userService.getOneUserById(parsedUserId);

    if (!user) {
      this.logger.log('Invalid user id provided: ' + createObjectiveDto.userId);

      throw new HttpException('Invalid user provided!', HttpStatus.BAD_REQUEST);
    }

    const objective = await this.objectiveModel.create({
      name: createObjectiveDto.name,
      description: createObjectiveDto.description,
      weightValue: createObjectiveDto.weightValue,
      weightType: createObjectiveDto.weightType,
      status: ObjectiveStatus.Opened,
      startDate: createObjectiveDto.startDate,
      endDate: createObjectiveDto.endDate,
      user: user._id,
      okrs: [],
      documents: [],
    });

    return {
      success: true,
      message: 'Objective created successfully!',
      data: objective,
    };
  }

  async createOKRForObjective(objectiveId: mongoose.Types.ObjectId, createOkrDto: CreateOKRDto): Promise<ApiResponse<Partial<OKR>>> {
    const objective = await this.objectiveModel.findById(objectiveId);

    if (!objective) {
      throw new HttpException('Invalid objective!', HttpStatus.BAD_REQUEST);
    }

    const totalExistingWeight = sumBy(objective.okrs, 'weight');
    const maxAvailableWeight = objective.weightValue - totalExistingWeight;

    if (createOkrDto.weight > maxAvailableWeight) {
      throw new HttpException(`The provided weight is more than the available weight: ${maxAvailableWeight}`, HttpStatus.BAD_REQUEST);
    }

    objective.okrs.push({
      name: createOkrDto.name,
      description: createOkrDto.description,
      weight: createOkrDto.weight,
      comments: createOkrDto.comments,
      status: OKRStatus.Pending,
    });

    await objective.save();

    return {
      success: true,
      message: 'OKR created successfully!',
      data: pick(createOkrDto, ['name', 'description', 'weight']),
    };
  }

  async getOKRByStatus(userId: mongoose.Types.ObjectId) {
    return this.objectiveModel.aggregate([
      { $match: { user: userId } },
      {
        $project: {
          statusBreakdown: {
            pending: {
              $size: {
                $filter: {
                  input: '$okrs',
                  as: 'okr',
                  cond: { $eq: ['$$okr.status', OKRStatus.Pending] },
                },
              },
            },
            ongoing: {
              $size: {
                $filter: {
                  input: '$okrs',
                  as: 'okr',
                  cond: { $eq: ['$$okr.status', OKRStatus.Ongoing] },
                },
              },
            },
            completed: {
              $size: {
                $filter: {
                  input: '$okrs',
                  as: 'okr',
                  cond: { $eq: ['$$okr.status', OKRStatus.Completed] },
                },
              },
            },
            totalOkrs: { $size: { $ifNull: ['$okrs', []] } },
          },
          completionValue: {
            $sum: {
              $map: {
                input: {
                  $filter: {
                    input: '$okrs',
                    as: 'okr',
                    cond: { $eq: ['$$okr.status', OKRStatus.Completed] },
                  },
                },
                as: 'completedOkr',
                in: '$$completedOkr.weight',
              },
            },
          },
        },
      },
    ]);
  }

  async uploadDocumentForObjective(objectiveId: mongoose.Types.ObjectId, file: Express.Multer.File): Promise<ApiResponse<Doc>> {
    const objective = await this.objectiveModel.findById(objectiveId);

    if (!objective) {
      throw new HttpException('Invalid objective!', HttpStatus.BAD_REQUEST);
    }

    const response = await this.cloudinaryService.uploadFile(file);

    if (!response) {
      throw new HttpException('Could not upload the document!', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const newDocument: Doc = {
      name: response.original_filename as string,
      url: response.secure_url as string,
      type: response.format as string,
    };

    objective.documents.push(newDocument);
    await objective.save();

    return {
      success: true,
      message: 'Uploaded Document Successfully!',
      data: newDocument,
    };
  }
}
