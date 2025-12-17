// Backend DTO Models

export class CustomerDTO {
    SessionUserID: number;
    CustomerID: number;
    Name: string;
    Surname: string;
    CustomerType: string;
    CustomerGroup: string;
    Email: string;
    Phone: string;
    SecondaryPhone: string;
    Address: string;
    City: string;
    District: string;
    Country: string;
    PostalCode: string;
    Statu: boolean;
    Notes: string;
    TaxNumber: string;
    BirthDate: string;
    Gender: string;  // male | female | other -> string olarak döner
    CompanyName: string;
    Website: string;
    LastPurchaseDate: string;
    DiscountRate: number;
    PaymentTerms: string;
    ContactPerson: string;
    Tags: string;

    constructor(data: any = {}) {
        this.SessionUserID = data.SessionUserID;
        this.CustomerID = data.CustomerID;
        this.Name = data.Name;
        this.Surname = data.Surname;
        this.CustomerType = data.CustomerType;
        this.CustomerGroup = data.CustomerGroup;
        this.Email = data.Email;
        this.Phone = data.Phone;
        this.SecondaryPhone = data.SecondaryPhone;
        this.Address = data.Address;
        this.City = data.City;
        this.District = data.District;
        this.Country = data.Country;
        this.PostalCode = data.PostalCode;
        this.Statu = data.Statu;
        this.Notes = data.Notes;
        this.TaxNumber = data.TaxNumber;
        this.BirthDate = data.BirthDate;
        this.Gender = data.Gender;
        this.CompanyName = data.CompanyName;
        this.Website = data.Website;
        this.LastPurchaseDate = data.LastPurchaseDate;
        this.DiscountRate = Number(data.DiscountRate);
        this.PaymentTerms = data.PaymentTerms;
        this.ContactPerson = data.ContactPerson;
        this.Tags = data.Tags;
    }
}

export class ProductDTO {
    SessionUserID: number;
    ProductID: number;
    ProductName: string;
    ProductPrice?: number;
    ProductCost?: number;
    ProductStock?: number;
    ProductMinStock?: number;
    ProductCategory?: string;
    ProductBarcode?: string;
    ProductDescription?: string;
    ProductUnit?: 'piece' | 'kg' | 'liter' | 'meter';
    Statu?: boolean;
    Supplier?: string;
    Brand?: string;
    SKU?: string;
    Weight?: number;
    Dimensions?: string;
    ExpiryDate?: string;
    Location?: string;
    TaxRate?: number;
    CreatedDate?: string;
    UpdatedDate?: string;
    Tags?: string;
    ImageURL?: string;
    TotalSales?: number;
    LastSaleDate?: string;

    constructor(data: any = {}) {
        this.SessionUserID = data.SessionUserID;
        this.ProductID = data.ProductID ?? 0;
        this.ProductName = data.ProductName ?? '';
        this.ProductPrice = data.ProductPrice ?? null;
        this.ProductCost = data.ProductCost ?? null;
        this.ProductStock = data.ProductStock ?? null;
        this.ProductMinStock = data.ProductMinStock ?? null;
        this.ProductCategory = data.ProductCategory ?? '';
        this.ProductBarcode = data.ProductBarcode ?? '';
        this.ProductDescription = data.ProductDescription ?? '';
        this.ProductUnit = data.ProductUnit ?? 'piece';
        this.Statu = data.Statu ?? true;
        this.Supplier = data.Supplier ?? '';
        this.Brand = data.Brand ?? '';
        this.SKU = data.SKU ?? '';
        this.Weight = data.Weight ?? null;
        this.Dimensions = data.Dimensions ?? '';
        this.ExpiryDate = data.ExpiryDate ?? '';
        this.Location = data.Location ?? '';
        this.TaxRate = data.TaxRate ?? null;
        this.CreatedDate = data.CreatedDate ?? '';
        this.UpdatedDate = data.UpdatedDate ?? '';
        this.Tags = data.Tags ?? '';
        this.ImageURL = data.ImageURL ?? '';
        this.TotalSales = data.TotalSales ?? null;
        this.LastSaleDate = data.LastSaleDate ?? '';
    }
}

export class FinanceTransactionDTO {
    SessionUserID: number;
    TransactionID?: number;
    TransactionType: string;
    Amount: number;
    Description?: string;
    Category?: string;
    TransactionDate: string;
    FinanceTransactionDetail?: FinanceTransactionDetail[];

    constructor(data: any = {}) {
        this.SessionUserID = data.SessionUserID;
        this.TransactionID = data.TransactionID;
        this.TransactionType = data.TransactionType;
        this.Amount = Number(data.Amount ?? 0);
        this.Description = data.Description;
        this.Category = data.Category;
        this.TransactionDate = data.TransactionDate;

        this.FinanceTransactionDetail = data.FinanceTransactionDetail?.map((x: any) => new FinanceTransactionDetail(x)) || [];
    }
}

export class FinanceTransactionDetail {
    SessionUserID: number;
    DetailID?: number;
    TransactionID!: number;
    DetailName?: string;
    DetailDescription?: string;
    Amount?: number;

    constructor(data: any = {}) {
        this.SessionUserID = data.SessionUserID;
        this.DetailID = data.DetailID;
        this.TransactionID = data.TransactionID;
        this.DetailName = data.DetailName;
        this.DetailDescription = data.DetailDescription;
        this.Amount = Number(data.Amount ?? 0);
    }
}

export interface ChartData {
    label: string;
    value: number;
    color: string;
}

export interface ReportData {
    totalValue: number;
    changePercent: number;
    lastUpdated: Date;
    chartData: ChartData[];
    listData: any[];
    period: '7d' | '30d' | '90d';
    chartType: 'chart' | 'list' | 'chartlist';
    status: 'success' | 'warning' | 'error' | 'info';
}

export class PostLoginDTO {
    Email: string;
    Password: string;
    DeviceId?: string;
    AppVersion?: string;
    Platform?: string;
    ClientType?: string;

    constructor(data: any) {
        this.Email = data.Email;
        this.Password = data.Password;
        this.DeviceId = data.DeviceId;
        this.AppVersion = data.AppVersion;
        this.Platform = data.Platform;
        this.ClientType = data.ClientType;
    }
}

export class UserDTO {
    UserID: number;
    Name: string;
    Email: string;
    Password?: string;
    ConfirmPassword?: string;
    UserImgURL?: string;
    StoreName?: string;
    StoreAddress?: string;
    StorePhone?: string;
    StoreWebsite?: string;

    constructor(data: any = {}) {
        this.UserID = data.UserID || data.userID || data.id || 0;
        this.Name = data.Name || data.name || '';
        this.Email = data.Email || data.email || '';
        this.Password = data.Password || data.password;
        this.ConfirmPassword = data.ConfirmPassword || data.confirmPassword;
        this.UserImgURL = data.UserImgURL || data.userImgURL || data.avatar || data.Avatar;
        this.StoreName = data.StoreName || data.storeName;
        this.StoreAddress = data.StoreAddress || data.storeAddress;
        this.StorePhone = data.StorePhone || data.storePhone || data.phone || data.Phone;
        this.StoreWebsite = data.StoreWebsite || data.storeWebsite;
    }
}




export class PostRegisterDTO {
    Name: string;
    SurName: string;
    Email: string;
    Password: string;
    Phone: string;
    StoreName?: string;
    DeviceId?: string;
    AppVersion?: string;
    Platform?: string;
    DeviceName?: string;
    AppName?: string;
    DeviceBrand?: string;
    DeviceModel?: string;
    DeviceType?: string;
    OSVersion?: string;
    IsEmulator?: boolean;
    Carrier?: string;

    constructor(data: any) {
        this.Name = data.Name;
        this.SurName = data.SurName;
        this.Email = data.Email;
        this.Password = data.Password;
        this.Phone = data.Phone;
        this.StoreName = data.StoreName;
        this.DeviceId = data.DeviceId;
        this.AppVersion = data.AppVersion;
        this.Platform = data.Platform;
        this.DeviceName = data.DeviceName;
        this.AppName = data.AppName;
        this.DeviceBrand = data.DeviceBrand;
        this.DeviceModel = data.DeviceModel;
        this.DeviceType = data.DeviceType;
        this.OSVersion = data.OSVersion;
        this.IsEmulator = data.IsEmulator;
        this.Carrier = data.Carrier;
    }
}

type TitleType = 'Başarılı' | 'Hata' | 'Uyarı' | null;
type TypeType = 'success' | 'error' | 'warning' | 'info' | null;

interface IApiResponse {
    status: boolean;
    title?: TitleType;
    message?: string | any;
    type?: TypeType;
    data?: any | null;
}

export class APIResponse<T = any> {
    status: boolean;
    title?: TitleType;
    message?: string | null;
    type?: TypeType;
    data: T | null;

    constructor(data: IApiResponse) {
        this.status = data.status;
        this.title = data.title;
        this.message = data.message;
        this.type = data.type;
        this.data = data.data as T | null;
    }
}

