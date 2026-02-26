import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import { PinService } from '../services/pin.service';

@Injectable({
  providedIn: 'root',
})
export class PinGuard implements CanActivate {
  constructor(
    private readonly pinService: PinService,
    private readonly router: Router,
  ) {}

  async canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean | UrlTree> {
    const enabled = await this.pinService.isPinLockEnabled();
    if (!enabled) return true;

    const hasPin = await this.pinService.isPinSet();
    if (!hasPin) {
      return this.router.createUrlTree(['/pin'], {
        queryParams: { mode: 'set', returnUrl: state.url },
      });
    }

    if (this.pinService.isUnlocked()) return true;

    return this.router.createUrlTree(['/pin'], {
      queryParams: { returnUrl: state.url },
    });
  }
}
