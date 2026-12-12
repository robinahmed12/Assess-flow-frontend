"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRightIcon, CaretDownIcon, FileTextIcon, GaugeIcon, ListChecksIcon,
  ListIcon, ReceiptIcon, ShieldCheckIcon, SignOutIcon, UsersIcon, XIcon, type Icon,
} from "@phosphor-icons/react";

import { ROUTES } from "@/src/config/routes";
import { useLogout, useMe } from "@/src/features/auth/hooks";
import { USER_ROLES, type AuthUser, type UserRole } from "@/src/features/auth/types";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/src/shared/components/ui/dropdown-menu";
import {
  Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/src/shared/components/ui/sheet";
import { cn } from "@/src/shared/utils";

import { PublicBrand } from "./public-brand";
import styles from "./landing.module.css";

type RoleLink = { label: string; href: string; icon: Icon };

const roleLinks: Record<UserRole, RoleLink[]> = {
  [USER_ROLES.CANDIDATE]: [
    { label: "Dashboard", href: ROUTES.candidateDashboard, icon: GaugeIcon },
    { label: "Assessments", href: ROUTES.candidateAssessments, icon: ListChecksIcon },
    { label: "My Attempts", href: ROUTES.candidateAttempts, icon: FileTextIcon },
  ],
  [USER_ROLES.RECRUITER]: [
    { label: "Dashboard", href: ROUTES.recruiterDashboard, icon: GaugeIcon },
    { label: "Problems", href: ROUTES.recruiterProblems, icon: FileTextIcon },
    { label: "Assessments", href: ROUTES.recruiterAssessments, icon: ListChecksIcon },
    { label: "Company", href: ROUTES.recruiterCompany, icon: ShieldCheckIcon },
    { label: "Billing", href: ROUTES.recruiterBilling, icon: ReceiptIcon },
  ],
  [USER_ROLES.ADMIN]: [
    { label: "Dashboard", href: ROUTES.adminDashboard, icon: GaugeIcon },
    { label: "Users", href: ROUTES.adminUsers, icon: UsersIcon },
    { label: "Audit Logs", href: ROUTES.adminAuditLogs, icon: ShieldCheckIcon },
    { label: "Payments", href: ROUTES.adminPayments, icon: ReceiptIcon },
  ],
};

const roleLabels: Record<UserRole, string> = {
  [USER_ROLES.CANDIDATE]: "Candidate",
  [USER_ROLES.RECRUITER]: "Recruiter",
  [USER_ROLES.ADMIN]: "Admin",
};

const publicLinks = [
  ["Home", ROUTES.home],
  ["About", ROUTES.about],
  ["Services", ROUTES.services],
  ["Pricing", ROUTES.pricing],
  ["Blog", ROUTES.blog],
  ["Contact", ROUTES.contact],
] as const;

function PublicNavigation({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className={mobile ? styles.mobileNav : styles.desktopNav} aria-label={mobile ? "Mobile navigation" : "Main navigation"}>
      <ul>
        {publicLinks.map(([label, href]) => (
          <li key={href}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined} onClick={onNavigate}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function AccountMenu({ user, onSignOut }: { user: AuthUser; onSignOut: () => void }) {
  const nameParts = user.name.trim().split(/\s+/);
  const initials = (nameParts.length > 1
    ? nameParts[0][0] + nameParts.at(-1)![0]
    : nameParts[0].slice(0, 2)
  ).toUpperCase() || "?";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={styles.accountTrigger}
        aria-label={`Account menu for ${user.name}`}
      >
        <span className={styles.accountAvatar} aria-hidden="true">{initials}</span>
        <span className={styles.accountName}>{nameParts[0]}</span>
        <CaretDownIcon aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className={styles.accountMenu}>
        <DropdownMenuGroup>
          <DropdownMenuLabel className={styles.accountLabel}>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span>{roleLabels[user.role]}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {(roleLinks[user.role] ?? []).map(({ label, href, icon: LinkIcon }) => (
          <DropdownMenuItem key={href} render={<Link href={href} />}>
            <LinkIcon aria-hidden="true" />{label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onSignOut}>
          <SignOutIcon aria-hidden="true" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function LandingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: user, isLoading } = useMe();
  const signOut = useLogout();
  const closeMenu = () => setMobileOpen(false);

  return (
    <header className={styles.header}>
      <div className={cn(styles.container, styles.headerInner)}>
        <Link href={ROUTES.home} className={styles.brandLink}><PublicBrand /></Link>
        <PublicNavigation />

        <div className={styles.headerActions}>
          {isLoading ? (
            <span className={styles.authPlaceholder} aria-hidden="true" />
          ) : user ? (
            <AccountMenu user={user} onSignOut={signOut} />
          ) : (
            <>
              <Link href={ROUTES.login} className={styles.headerSignIn}>Sign in</Link>
              <Link href={ROUTES.registerRecruiter} className={cn(styles.primary, styles.headerRegister)}>
                Register your company <ArrowRightIcon aria-hidden="true" />
              </Link>
            </>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className={styles.menuTrigger} aria-label="Toggle navigation menu">
              <ListIcon aria-hidden="true" />
            </SheetTrigger>
            <SheetContent side="right" showCloseButton={false} className={styles.drawer}>
              <SheetHeader className={styles.drawerHeader}>
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <Link href={ROUTES.home} onClick={closeMenu} className={styles.brandLink}><PublicBrand /></Link>
                <SheetClose className={styles.drawerClose} aria-label="Close navigation">
                  <XIcon aria-hidden="true" />
                </SheetClose>
              </SheetHeader>
              <div className={styles.drawerBody}>
                <PublicNavigation mobile onNavigate={closeMenu} />
                {user && (
                  <nav className={styles.workspaceNav} aria-label={`${roleLabels[user.role]} workspace`}>
                    <p>{roleLabels[user.role]} workspace</p>
                    <ul>
                      {(roleLinks[user.role] ?? []).map(({ label, href, icon: LinkIcon }) => (
                        <li key={href}><Link href={href} onClick={closeMenu}><LinkIcon aria-hidden="true" />{label}</Link></li>
                      ))}
                    </ul>
                  </nav>
                )}
              </div>
              <div className={styles.drawerActions}>
                {user ? (
                  <button type="button" className={styles.secondary} onClick={() => { closeMenu(); signOut(); }}>
                    <SignOutIcon aria-hidden="true" /> Sign out
                  </button>
                ) : !isLoading && (
                  <>
                    <Link href={ROUTES.registerRecruiter} className={styles.primary} onClick={closeMenu}>Register your company</Link>
                    <Link href={ROUTES.register} className={styles.secondary} onClick={closeMenu}>Create a candidate account</Link>
                    <Link href={ROUTES.login} className={styles.textAction} onClick={closeMenu}>Sign in</Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
