export interface AnagrammatorWorkerRequest {
  id: string;
  type: 'anagrammatorWorkerRequest';
  input: string;
  offset: number;
  length: number;
}

export interface AnagrammatorWorkerResponse {
  id: string;
  type: 'anagrammatorWorkerResponse';
  anagramms: Array<string>;
}
