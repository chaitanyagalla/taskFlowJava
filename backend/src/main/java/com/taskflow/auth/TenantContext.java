package com.taskflow.auth;

public final class TenantContext {
    private static final ThreadLocal<Long> ORGANIZATION = new ThreadLocal<>();

    private TenantContext() {
    }

    public static void setOrganizationId(Long organizationId) {
        ORGANIZATION.set(organizationId);
    }

    public static Long getOrganizationId() {
        return ORGANIZATION.get();
    }

    public static void clear() {
        ORGANIZATION.remove();
    }
}
