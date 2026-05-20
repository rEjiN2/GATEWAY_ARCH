export interface GetCurrentTimeParams {
    timezone?: string;
}

export interface CreateTicketInput {
    type: "query" | "complaint" | "suggestion" | "feedback" | "other";
    name: string;
    email: string;
    phoneNumber: string;
    message: string;
    attachment?: string | string[] | null;
    branchId?: string;
    userId?: string;
    isCompanyUser?: boolean;
    createdType?: "client" | "admin";
    createdByName?: string;
}

export interface GetCurrentTimeResponse {
    status: boolean;
    message: string;
    data: {
        timeId: string;
        utcTime: string;
        specifiedTime: string;
        appSpecifiedTime: string;
        timezone?: string;
    };
};

export interface JobVaccancyInput {
     page : number;
     pageLimit : number;
     search : string;
     type :  "Full-Time" | "Part-Time" | "Contract" | "Internship";
     department : string;
     location : string;
     startDate : Date;
     endDate : Date;
     status : "Active" | "Closed" | "On-Hold";
}

export interface JobVacancyResponse {
    status: boolean;
    message: string;
    totalCount: number;
    data:  {
            title: string;
            department: string;
            location: string;
            type: "Full-Time" | "Part-Time" | "Contract" | "Internship";
            description: string;
            requirements: string[];
            responsibilities: string[];
            salary: {
                min: number;
                max: number;
                currency: string;
            };
            benefits: string[];
            skills: string[];
            expericence : string;
            education : string;
            applicationUrl: string;
            isRemote: boolean;
            status: "Active" | "Closed" | "On-Hold";
            applicationDeadline: Date;
            createdBy: string;
            createdAt: Date;
        }[];
}

export interface applyForJobInput {
    jobId: string;
    firstName: string;
    lastName?: string;
    email: string;
    phone: any;
    address?: string;
    expectedSalary: string;
    portfolioUrl?: string;
    linkedInUrl?: string;
    resumeUrl: string;
    coverLetterUrl?: string;
    education?: string[];
    experience?: string[];
    skills?: string[];
    notes?: {
        content: string;
        createdBy: string;
    }[];
}

export interface JobApplicationResponse {
    status: boolean;
    message: string;
    data?: any;
}

export interface SendOtpInput {
    tEmail: string;
    tUserType: number;
    tDeviceId: string;
}

export interface SendOtpResponse {
    status: boolean;
    message: string;
    data?: any;
}