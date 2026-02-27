import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AutService {

private url='http://127.0.0.1:5000/api/auth';
constructor(private http: HttpClient) { }

register(data: any): Observable<any> {
    return this.http.post(`${this.url}/register`, data);
  }


}
