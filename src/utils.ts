import * as XLSX from 'xlsx';
import type { ContactRow } from './types';

const API_BASE_URL = 'http://localhost:5000/api';

// --- HELPER: Normalize Keys ---
// This ensures that "Company Name", "company", "Business" all map to "COMPANY NAME"
// And "Email", "e-mail" map to "EMAIL"
const normalizeData = (rawData: any[]): ContactRow[] => {
    return rawData.map((row, index) => {
        const newRow: ContactRow = { id: `row-${index}` };

        Object.keys(row).forEach((key) => {
            const value = String(row[key] || '').trim();
            if (!value) return; // Skip empty cells

            const upperKey = key.toUpperCase().trim();

            // Smart Mapping
            let normalizedKey = upperKey;
            if (upperKey === 'COMPANY' || upperKey === 'BUSINESS' || upperKey === 'NAME') {
                normalizedKey = 'COMPANY NAME';
            } else if (upperKey === 'E-MAIL' || upperKey === 'MAIL' || upperKey === 'EMAIL ADDRESS') {
                normalizedKey = 'EMAIL';
            }

            newRow[normalizedKey] = value;
        });
        return newRow;
    });
};

// --- PARSERS ---

export const parseExcel = (buffer: ArrayBuffer): ContactRow[] => {
    try {
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        // Convert to JSON, treating all values as strings initially to avoid format issues
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        return normalizeData(jsonData);
    } catch (error) {
        console.error("Excel Parse Error:", error);
        return [];
    }
};

export const parseCSV = (text: string): ContactRow[] => {
    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length < 2) return [];

    // Helper to split by comma ONLY if not inside quotes
    const splitCSVLine = (line: string) => {
        return line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(val => val.trim().replace(/^"|"$/g, ''));
    };

    const headers = splitCSVLine(lines[0]);

    const rawData = lines.slice(1).map((line) => {
        const values = splitCSVLine(line);
        const rowObj: any = {};
        headers.forEach((header, i) => {
            rowObj[header] = values[i] || '';
        });
        return rowObj;
    });

    return normalizeData(rawData);
};

export const replaceTemplateVariables = (template: string, data: ContactRow): string => {
    let result = template;
    Object.keys(data).forEach(key => {
        // Escape special regex characters if any
        const safeKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`{{${safeKey}}}`, 'gi');
        result = result.replace(regex, data[key] || '');
    });
    return result;
};

// --- REAL BACKEND INTEGRATION ---

export const trackUserInAtlas = async (email: string, company: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/track`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, companyName: company })
        });

        if (!response.ok) throw new Error('Failed to track');
        return await response.json();
    } catch (error) {
        console.error('API Error (Tracking):', error);
        throw error;
    }
};

export const sendEmailViaServer = async (
    smtpEmail: string,
    smtpPassword: string,
    recipientEmail: string,
    subject: string,
    body: string
) => {
    try {
        const response = await fetch(`${API_BASE_URL}/send-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                smtpEmail,
                smtpPassword,
                recipientEmail,
                subject,
                body
            })
        });

        const data = await response.json();
        if (!data.success) throw new Error(data.error || 'Server error');
        return data;
    } catch (error) {
        console.error('API Error (Emailing):', error);
        throw error;
    }
};
