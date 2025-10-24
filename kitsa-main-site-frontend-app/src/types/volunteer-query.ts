export type QUERY_CONDITION_OPERATOR = "AND" | "OR";
export type QUERY_CONDITION_COMPARATOR =
  | "="
  | "!="
  | ">"
  | ">="
  | "<"
  | "<="
  | "IS NULL"
  | "IS NOT NULL"
  | "IN"
  | "NOT IN"
  | "LIKE";

export interface QueryCondition {
  table: string;
  column: string;
  columnType: string;
  comparator: QUERY_CONDITION_COMPARATOR;
  value: string | string[];
}

export interface VolunteerQuery {
  conditions: QueryCondition[];
  leftBrackets: number[];
  rightBrackets: number[];
  operators: QUERY_CONDITION_OPERATOR[];
}

export interface VolunteerQueryRecord {
  id?: number;
  query_title: string;
  query_display: string;
  query: VolunteerQuery;
}
