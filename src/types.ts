export interface ContactRow {
    id: string;
    "COMPANY NAME"?: string;
    "ADD."?: string;
    CITY?: string;
    PIN?: string;
    STATE?: string;
    PHONE?: string;
    MOBILE?: string;
    EMAIL?: string;
    [key: string]: string | undefined;
}

export interface EmailLog {
    id: string;
    recipient: string;
    company: string;
    status: 'pending' | 'sent' | 'failed' | 'clicked';
    timestamp: string;
}

export interface MongoUser {
    _id: string;
    email: string;
    companyName: string;
    clickTime: Date;
    source: 'email_campaign_v1';
}