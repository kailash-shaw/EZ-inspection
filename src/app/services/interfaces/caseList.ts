export interface CaseList {
    id: number;
    address: string;
    admin_id: string;
    assigned_for: string;
    case_id: string;
    case_status: string;
    created_date: string;
    inspecter: string;
    name: string;
    schedule: string;
    show_gal: number;
    status: string;
    sync: number;
    offline: number;
}
export interface InsTypeInterface {
    id: number;
    admin_id: string;
    del_flag: string;
    type_id: string;
    type_name: string;
}
export interface AllQuestionsInterface {
    id: number;
    questions: string;
}
export interface PostData {
    id: number;
    case_id: string;
    inspec_id: string;
    questions_id: string;
    genrans: string;
    val: string;
}
export interface PostImages {
    id: number;
    case_id: string;
    inspec_id: string;
    questions_id: string;
    images: string;
}

export interface DeleteImages {
    id: number;
    case_id: string;
    inspec_id: string;
    questions_id: string;
    timestamp: string;
}
