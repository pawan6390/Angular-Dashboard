import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { User, UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {

  
  private readonly SEED: User[] = [
    { id: 1, name: 'Sarah Chen',    email: 'sarah.chen@acme.com',  role: 'Admin',  added: '2 days ago'  },
    { id: 2, name: 'Marcus Webb',   email: 'm.webb@acme.com',       role: 'Editor', added: '5 days ago'  },
    { id: 3, name: 'Priya Sharma',  email: 'priya@acme.com',        role: 'Viewer', added: '1 week ago'  },
    { id: 4, name: 'Jordan Blake',  email: 'jordan.b@acme.com',     role: 'Editor', added: '2 weeks ago' },
    { id: 5, name: 'Nadia Okafor',  email: 'n.okafor@acme.com',     role: 'Viewer', added: '3 weeks ago' },
  ];

  
  private _users$ = new BehaviorSubject<User[]>([...this.SEED]);
  private _nextId  = this.SEED.length + 1;

  
  readonly users$: Observable<User[]> = this._users$.asObservable();

  readonly roleCounts$: Observable<Record<UserRole, number>> = this._users$.pipe(
    map(users => ({
      Admin:  users.filter(u => u.role === 'Admin').length,
      Editor: users.filter(u => u.role === 'Editor').length,
      Viewer: users.filter(u => u.role === 'Viewer').length,
    }))
  );

  
  addUser(payload: Omit<User, 'id' | 'added'>): void {
    const newUser: User = {
      ...payload,
      id:    this._nextId++,
      added: 'Just now',
    };
    this._users$.next([newUser, ...this._users$.getValue()]);
  }

  getSnapshot(): User[] {
    return this._users$.getValue();
  }
}
