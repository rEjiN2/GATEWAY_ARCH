import mongoose, { Document, Schema, Model as MongooseModel } from "mongoose";

export interface IUserrole extends Document {
  userRole: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IYear extends Document {
  yearName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IModel extends Document {
  makeId: mongoose.Types.ObjectId;
  modelName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBranchusermapping extends Document {
  userId: mongoose.Types.ObjectId;
  branchId: mongoose.Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMake extends Document {
  makeName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ISeries extends Document {
  modelId: mongoose.Types.ObjectId;
  seriesName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IWarehouse extends Document {
  branchId: mongoose.Types.ObjectId;
  warehouseName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBuyerlimit extends Document {
  package: string;
  deposit: number;
  creditlimit: number;
  purchaselimit: number;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IAuctionfee extends Document {
  branchId: mongoose.Types.ObjectId;
  startamount: number;
  endamount: number;
  handlingfee: number;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}


export interface IHandlingfee extends Document {
  branchId: mongoose.Types.ObjectId;
  basePlan: number;
  premiumPlan: number;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IInteriorcolor extends Document {
  colorName: string;
  colorCode: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IExteriorcolor extends Document {
  colorName: string;
  colorCode: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBodys extends Document {
  bodyName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IEngines extends Document {
  engineName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IDrivetype extends Document {
  drivetypeName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IFueltypes extends Document {
  fueltypeName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ITransmission extends Document {
  transName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICylinders extends Document {
  cylinderName: string;
  status: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMenu extends Document {
  parentId: mongoose.Types.ObjectId | null;
  menu: string;
  menuLink: string;
  link: string;
  displayOrder: number;
  icon: string;
  status: number;
  custombtn: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMenuaccess extends Document {
  userRoleId: mongoose.Types.ObjectId;
  menuId: mongoose.Types.ObjectId;
  read: number;
  add: number;
  edit: number;
  delete: number;
  import: number;
  export: number;
  custombtn: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ISellerplan extends Omit<Document, "increment"> {
  branchId: mongoose.Types.ObjectId;
  planName: string;
  planFor: string;
  listingFee: number;
  runs: number;
  auctionTypeFee: string;
  increment: number;
  amountValue: number;
  status: number;
  parkingDays: number;
  storage: number;
  initialfee: number;
  defaultbranchplan: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IService {
  description: string;
  quantity: number;
  rate: number;
  taxableAmount: number;
  taxRate: number;
  tax: number;
  amount: number;
}

export interface ICustomService extends Document {
  name: string;
  glId: mongoose.Types.ObjectId;
  status: number;
  services: IService[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IInventoryScheduling extends Document {
  branchId: mongoose.Types.ObjectId;
  date: Date;
  dateString: string;
  quota: number;
  createdBy: {
    id: mongoose.Types.ObjectId;
    name: string;
  };
  updatedBy: Array<{
    id: mongoose.Types.ObjectId;
    name: string;
  }>;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IInspectionCategory extends Document {
  name: string;
  isActive: boolean;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IInspectionSubCategory extends Document {
  categoryIds: mongoose.Types.ObjectId[];
  name: string;
  isActive: boolean;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const userroleSchema = new Schema<IUserrole>(
  {
    userRole: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const yearSchema = new Schema<IYear>(
  {
    yearName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const modelSchema = new Schema<IModel>(
  {
    makeId: {
      type: mongoose.Types.ObjectId,
      default: new mongoose.Types.ObjectId(),
      index: true,
    },
    modelName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const branchusermappingSchema = new Schema<IBranchusermapping>(
  {
    userId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    branchId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const makeSchema = new Schema<IMake>(
  {
    makeName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const seriesSchema = new Schema<ISeries>(
  {
    modelId: {
      type: mongoose.Types.ObjectId,
      default: new mongoose.Types.ObjectId(),
      index: true,
    },
    seriesName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const warehouseSchema = new Schema<IWarehouse>(
  {
    branchId: {
      type: mongoose.Types.ObjectId,
      default: new mongoose.Types.ObjectId(),
      index: true,
    },
    warehouseName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const buyerlimitSchema = new Schema<IBuyerlimit>(
  {
    package: { type: String, default: "" },
    deposit: { type: Number, default: 0 },
    creditlimit: { type: Number, default: 0 },
    purchaselimit: { type: Number, default: 0 },
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const auctionfeeSchema = new Schema<IAuctionfee>(
  {
    branchId: {
      type: mongoose.Types.ObjectId,
      default: new mongoose.Types.ObjectId(),
      index: true,
    },
    startamount: { type: Number, default: 0 },
    endamount: { type: Number, default: 0 },
    handlingfee: { type: Number, default: 0 },
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const handlingfeeSchema = new Schema<IHandlingfee>(
  {
    branchId: {
      type: mongoose.Types.ObjectId,
      default: new mongoose.Types.ObjectId(),
      index: true,
    },
    basePlan: { type: Number, default: 0 },
    premiumPlan: { type: Number, default: 0 },
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const interiorcolorsSchema = new Schema<IInteriorcolor>(
  {
    colorName: String,
    colorCode: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const exteriorcolorsSchema = new Schema<IExteriorcolor>(
  {
    colorName: String,
    colorCode: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const bodySchema = new Schema<IBodys>(
  {
    bodyName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const engineSchema = new Schema<IEngines>(
  {
    engineName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const drivetypeSchema = new Schema<IDrivetype>(
  {
    drivetypeName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const fueltypeSchema = new Schema<IFueltypes>(
  {
    fueltypeName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const transmissionSchema = new Schema<ITransmission>(
  {
    transName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const cylindersSchema = new Schema<ICylinders>(
  {
    cylinderName: String,
    status: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const menuSchema = new Schema<IMenu>(
  {
    parentId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    menu: String,
    menuLink: String,
    link: String,
    displayOrder: { type: Number, default: 0 },
    icon: String,
    status: { type: Number, default: 0 },
    custombtn: String,
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const menuAccessSchema = new Schema<IMenuaccess>(
  {
    userRoleId: {
      type: mongoose.Types.ObjectId,
      default: new mongoose.Types.ObjectId(),
      index: true,
    },
    menuId: {
      type: mongoose.Types.ObjectId,
      default: new mongoose.Types.ObjectId(),
      index: true,
    },
    read: { type: Number, default: 0 },
    add: { type: Number, default: 0 },
    edit: { type: Number, default: 0 },
    delete: { type: Number, default: 0 },
    import: { type: Number, default: 0 },
    export: { type: Number, default: 0 },
    custombtn: String,
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const sellerplanSchema = new Schema(
  {
    branchId: {
      type: mongoose.Types.ObjectId,
      default: new mongoose.Types.ObjectId(),
      index: true,
    },
    planName: String,
    planFor: { type: String, default: "" },
    listingFee: { type: Number, default: 0 },
    runs: { type: Number, default: 0 },
    auctionTypeFee: String,
    increment: { type: Number, default: 0 },
    amountValue: { type: Number, default: 0 },
    status: { type: Number, default: 0 },
    parkingDays: { type: Number, default: 0 },
    storage: { type: Number, default: 0 },
    initialfee: { type: Number, default: 0 },
    defaultbranchplan: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

const serviceSchema = new Schema(
  {
    description: { type: String, required: true },
    quantity: { type: Number, required: true },
    rate: { type: Number, required: true },
    taxableAmount: { type: Number, required: true },
    taxRate: { type: Number, required: true },
    tax: { type: Number, required: true },
    amount: { type: Number, required: true },
  },
  { _id: false } as any
);

const customServiceSchema = new Schema<ICustomService>(
  {
    name: { type: String, required: true, unique: true, index: true },
    glId: {
      type: mongoose.Types.ObjectId,
      ref: "accountmasters",
      required: true,
      index: true,
    },
    status: { type: Number, default: 0 },
    services: { type: [serviceSchema], required: true },
  },
  { timestamps: true }
);

const inventorySchedulingSchema = new Schema<IInventoryScheduling>(
  {
    branchId: {
      type: mongoose.Types.ObjectId,
      ref: "branchs",
      required: true,
      index: true,
    },
    date: {
      type: Date,
      required: true,
    },
    dateString: {
      type: String,
      required: true,
    },
    quota: {
      type: Number,
      required: true,
      min: 0,
    },
    createdBy: {
      id: {
        type: mongoose.Types.ObjectId,
        ref: "users",
        index: true,
      },
      name: String,
    },
    updatedBy: [
      {
        id: {
          type: mongoose.Types.ObjectId,
          ref: "users",
          index: true,
        },
        name: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

inventorySchedulingSchema.index({ branchId: 1, date: 1 }, { unique: true });

const inspectionCategorySchema = new Schema<IInspectionCategory>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: String, default: "" },
  },
  { timestamps: true }
);

const inspectionSubcategorySchema = new Schema<IInspectionSubCategory>(
  {
    categoryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "InspectionCategory" }],
    name: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    isActive: { type: Boolean, default: true },
    createdBy: { type: String, default: "" },
  },
  { timestamps: true }
);

const Sellerplan: MongooseModel<ISellerplan> = mongoose.model<ISellerplan>("sellerplans", sellerplanSchema as any);
const Fueltypes: MongooseModel<IFueltypes> = mongoose.model<IFueltypes>("fueltypes", fueltypeSchema);
const Cylinders: MongooseModel<ICylinders> = mongoose.model<ICylinders>("cylinders", cylindersSchema);
const Transmission: MongooseModel<ITransmission> = mongoose.model<ITransmission>("transmissions", transmissionSchema);
const Userrole: MongooseModel<IUserrole> = mongoose.model<IUserrole>("userroles", userroleSchema);
const Engines: MongooseModel<IEngines> = mongoose.model<IEngines>("engines", engineSchema);
const Drivetype: MongooseModel<IDrivetype> = mongoose.model<IDrivetype>("drivetypes", drivetypeSchema);
const Bodys: MongooseModel<IBodys> = mongoose.model<IBodys>("bodys", bodySchema);
const interiorColor: MongooseModel<IInteriorcolor> = mongoose.model<IInteriorcolor>("interiorcolors", interiorcolorsSchema);
const exteriorColor: MongooseModel<IExteriorcolor> = mongoose.model<IExteriorcolor>("exteriorcolors", exteriorcolorsSchema);
const Auctionfee: MongooseModel<IAuctionfee> = mongoose.model<IAuctionfee>("auctionfees", auctionfeeSchema);
const Handlingfee: MongooseModel<IHandlingfee> = mongoose.model<IHandlingfee>("handlingfees", handlingfeeSchema);
const Buyerlimit: MongooseModel<IBuyerlimit> = mongoose.model<IBuyerlimit>("buyerlimits", buyerlimitSchema);
const Warehouse: MongooseModel<IWarehouse> = mongoose.model<IWarehouse>("warehouses", warehouseSchema);
const Series: MongooseModel<ISeries> = mongoose.model<ISeries>("series", seriesSchema);
const Make: MongooseModel<IMake> = mongoose.model<IMake>("makes", makeSchema);
const Branchusermapping: MongooseModel<IBranchusermapping> = mongoose.model<IBranchusermapping>(
  "branchusermappings",
  branchusermappingSchema
);
const CarModel: MongooseModel<IModel> = mongoose.model<IModel>("models", modelSchema);
const Year: MongooseModel<IYear> = mongoose.model<IYear>("years", yearSchema);
const Menu: MongooseModel<IMenu> = mongoose.model<IMenu>("menus", menuSchema);
const Menuaccess: MongooseModel<IMenuaccess> = mongoose.model<IMenuaccess>("menuaccesses", menuAccessSchema);
const CustomService: MongooseModel<ICustomService> = mongoose.model<ICustomService>("CustomService", customServiceSchema);
const InventoryScheduling: MongooseModel<IInventoryScheduling> = mongoose.model<IInventoryScheduling>(
  "InventoryScheduling",
  inventorySchedulingSchema
);
const InspectionCategory: MongooseModel<IInspectionCategory> = mongoose.model<IInspectionCategory>(
  "InspectionCategory",
  inspectionCategorySchema
);
const InspectionSubCategory: MongooseModel<IInspectionSubCategory> = mongoose.model<IInspectionSubCategory>(
  "InspectionSubCategory",
  inspectionSubcategorySchema
);

export const Master = {
  Userrole,
  Year,
  Model: CarModel,
  Branchusermapping,
  Make,
  Series,
  Warehouse,
  Buyerlimit,
  Auctionfee,
  Handlingfee,
  interiorColor,
  exteriorColor,
  Bodys,
  Engines,
  Drivetype,
  Transmission,
  Cylinders,
  Fueltypes,
  Sellerplan,
  Menu,
  Menuaccess,
  CustomService,
  InventoryScheduling,
  InspectionCategory,
  InspectionSubCategory,
};

// Export individual models as well
export {
  Userrole,
  Year,
  CarModel as Model,
  Branchusermapping,
  Make,
  Series,
  Warehouse,
  Buyerlimit,
  Auctionfee,
  Handlingfee,
  interiorColor,
  exteriorColor,
  Bodys,
  Engines,
  Drivetype,
  Transmission,
  Cylinders,
  Fueltypes,
  Sellerplan,
  Menu,
  Menuaccess,
  CustomService,
  InventoryScheduling,
  InspectionCategory,
  InspectionSubCategory,
  CarModel,
};

