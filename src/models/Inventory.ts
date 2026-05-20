import mongoose, { Document, Schema, Model } from "mongoose";

export interface IInventory extends Document {
  lotNo: number;
  keyNo: string;
  branchId: mongoose.Types.ObjectId | null;
  branch: {
    branchName?: string;
  };
  warehosId: mongoose.Types.ObjectId | null;
  warehouse: {
    warehouseName?: string;
  };
  sellerId: mongoose.Types.ObjectId | null;
  salesUserId: mongoose.Types.ObjectId | null;
  vin: string;
  make: mongoose.Types.ObjectId | null;
  makes: {
    makeName?: string;
  };
  modelId: mongoose.Types.ObjectId | null;
  models: {
    modelName?: string;
  };
  specification: string;
  year: string;
  interiorcolorId: mongoose.Types.ObjectId | null;
  interiorColor: {
    colorName?: string;
    colorCode?: string;
  };
  exteriorcolorId: mongoose.Types.ObjectId | null;
  exteriorColor: {
    colorName?: string;
    colorCode?: string;
  };
  bodyId: mongoose.Types.ObjectId | null;
  body: {
    bodyName?: string;
  };
  drivetypeId: mongoose.Types.ObjectId | null;
  driveType: {
    drivetypeName?: string;
  };
  engineId: mongoose.Types.ObjectId | null;
  engine: {
    engineName?: string;
  };
  seriesId: mongoose.Types.ObjectId | null;
  series: {
    seriesName?: string;
  };
  fueltypeId: mongoose.Types.ObjectId | null;
  fuelType: {
    fueltypeName?: string;
  };
  transmissionId: mongoose.Types.ObjectId | null;
  transmission: {
    transName?: string;
  };
  receiptId: mongoose.Types.ObjectId | null;
  milage: number;
  costPrice: number;
  startingBid: number;
  marketPrice: number;
  mutuallyAgreedStartingBid: number;
  containerNo: string;
  reservePrice: number;
  invoicePrice: number;
  purchaseFrom: string;
  purchaserId: string;
  sapDbCode: string;
  purchaseEntity: string;
  itemSapId: string;
  AuctioneerSapId: string;
  purchaseDate: Date | null;
  sellerReservePrice: number;
  cylinder: number;
  sellerPriceAccept: string;
  lastAuctionDate: Date | null;
  lastBid: string;
  inventoryStatus: number;
  planPrice: number;
  rejectedMsg: string;
  carDocRecieved: number;
  vccDoc: string;
  mulkiya: string;
  hayaza: string;
  purchaseDoc: string;
  reservepriceDoc: string;
  QRCode: string;
  counterStatus: string;
  status: string;
  key: string;
  displayNo: number;
  getpassissue: number;
  completeRuns: number;
  totalCompletedRuns: number;
  inventcopy: number;
  transferId: mongoose.Types.ObjectId | null;
  inventoryPlanId: mongoose.Types.ObjectId | null;
  inventoryType: string;
  createdBy: string;
  isPaymentCleared: boolean;
  forReAuction: boolean;
  createdFrom: string;
  addedFrom: string;
  inventoryRemarks: string;
  internalInventoryRemarks: string;
  customsClearanceDate: Date | null;
  isCreatedBySalesReturn: boolean;
  bidWith: string;
  auctionSoldDate: Date | null;
  primaryDamage: string;
  secondaryDamage: string;
  isCostPriceUpdated: boolean;
  landedCostLocal: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ISellermappingbranch extends Document {
  sellerId: mongoose.Types.ObjectId | null;
  planId: mongoose.Types.ObjectId | null;
  branchId: mongoose.Types.ObjectId | null;
  createdAt?: Date;
  updatedAt?: Date;
}

// Inventory constants - you may want to move this to a constants file
const inventoryConstants = {
  sapDbCodeEnums: [] as string[], // Add your enum values here
};

const inventorySchema = new Schema<IInventory>(
  {
    lotNo: { type: Number, default: 0, index: true },
    keyNo: { type: String, default: "" },
    branchId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    branch: {
      branchName: String,
    },
    warehosId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    warehouse: {
      warehouseName: String,
    },
    sellerId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    salesUserId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    vin: {
      type: String,
      index: true,
    },
    make: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    makes: {
      makeName: String,
    },
    modelId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    models: {
      modelName: String,
    },
    specification: String,
    year: String,
    interiorcolorId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    interiorColor: {
      colorName: String,
      colorCode: String,
    },
    exteriorcolorId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    exteriorColor: {
      colorName: String,
      colorCode: String,
    },
    bodyId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    body: {
      bodyName: String,
    },
    drivetypeId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    driveType: {
      drivetypeName: String,
    },
    engineId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    engine: {
      engineName: String,
    },
    seriesId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    series: {
      seriesName: String,
    },
    fueltypeId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    fuelType: {
      fueltypeName: String,
    },
    transmissionId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    transmission: {
      transName: String,
    },
    receiptId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    milage: Number,
    costPrice: { type: Number, default: 0 },
    startingBid: { type: Number, default: 0 },
    marketPrice: { type: Number, default: 0 },
    mutuallyAgreedStartingBid: { type: Number, default: 0 },
    containerNo: { type: String, default: "", index: true },
    reservePrice: { type: Number, default: 0 },
    invoicePrice: { type: Number, default: 0 },
    purchaseFrom: { type: String, default: "" },
    purchaserId: { type: String, default: "" },
    sapDbCode: {
      type: String,
      default: "",
      validate: {
        validator: function (value: string) {
          if ((this as any).inventoryType === "direct") {
            return inventoryConstants.sapDbCodeEnums.includes(value);
          }
          return true;
        },
        message: "Invalid enum value for direct inventory",
      },
    },
    purchaseEntity: { type: String, default: "" },
    itemSapId: { type: String, default: "" },
    AuctioneerSapId: { type: String, default: "" },
    purchaseDate: { type: Date, default: null },
    sellerReservePrice: { type: Number, default: 0 },
    cylinder: { type: Number, default: 0 },
    sellerPriceAccept: String,
    lastAuctionDate: { type: Date },
    lastBid: { type: String, default: "" },
    inventoryStatus: { type: Number, default: 1, index: true },
    planPrice: Number,
    rejectedMsg: String,
    carDocRecieved: { type: Number, default: 0 },
    vccDoc: String,
    mulkiya: String,
    hayaza: String,
    purchaseDoc: String,
    reservepriceDoc: String,
    QRCode: String,
    counterStatus: String,
    status: String,
    key: String,
    displayNo: { type: Number, default: 0 },
    getpassissue: { type: Number, default: 0 },
    completeRuns: { type: Number, default: 0 },
    totalCompletedRuns: { type: Number, default: 0 },
    inventcopy: { type: Number, default: 0 },
    transferId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    inventoryPlanId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    inventoryType: { type: String, default: "" },
    createdBy: { type: String, default: "" },
    isPaymentCleared: { type: Boolean, default: false, index: true },
    forReAuction: { type: Boolean, default: false, index: true },
    createdFrom: String,
    addedFrom: String,
    inventoryRemarks: String,
    internalInventoryRemarks: String,
    customsClearanceDate: { type: Date, default: null },
    isCreatedBySalesReturn: { type: Boolean, default: false, index: true },
    bidWith: { type: String, default: "", index: true },
    auctionSoldDate: { type: Date, default: null, index: true },
    primaryDamage: { type: String, default: "", index: true },
    secondaryDamage: { type: String, default: "", index: true },
    isCostPriceUpdated: { type: Boolean, default: false, index: true },
    landedCostLocal: { type: Number, default: 0 },
  },
  {
    timestamps: {
      createdAt: "createdAt",
      updatedAt: "updatedAt",
    },
  }
);

inventorySchema.index({ inventoryType: 1, inventoryStatus: 1 });

const sellermappingbranchSchema = new Schema<ISellermappingbranch>(
  {
    sellerId: {
      type: mongoose.Types.ObjectId,
      default: null,
      index: true,
    },
    planId: {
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

const Inventory: Model<IInventory> = mongoose.model<IInventory>("inventorys", inventorySchema);
const Sellermappingbranch: Model<ISellermappingbranch> = mongoose.model<ISellermappingbranch>(
  "sellermappingbranchs",
  sellermappingbranchSchema
);

export { Inventory, Sellermappingbranch };
