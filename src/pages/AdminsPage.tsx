import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FIELD_LIMITS } from "../api/constants";
import { ADMIN_ROLE, type AdminUserDto } from "../api/types";
import { Modal } from "../components/Modal";
import { MODAL_SIZE } from "../components/constants";
import { PageActions } from "../components/PageActions";
import { PageHeader } from "../components/PageHeader";
import { Pagination } from "../components/Pagination";
import { Table, type Column } from "../components/Table";
import { TrashIcon } from "../components/icons";
import { Button, PasswordField, TextField } from "../components/ui";
import { usePageActionParams } from "../hooks/usePageActionParams";
import { usePageParam } from "../hooks/usePageParam";
import { format, text } from "../i18n";
import { FIRST_PAGE, REGEX_PATTERN } from "../lib/constants";
import { formatAdminRole, formatDateTime } from "../lib/format";
import {
  describeNewPasswordProblem,
  passwordComplexityHint,
} from "../lib/password";
import { notifyFailure, notifySuccess } from "../lib/toast";
import {
  createAdmin,
  deleteAdmin,
  listAdmins,
} from "../redux/actions/admins";
import { useAppDispatch, useAppSelector } from "../redux/store";
import {
  ADMINS_COLUMN_WIDTH,
  ADMINS_PAGE_SIZE,
  ADMIN_DIALOG,
  type AdminDialog,
} from "./constants";

interface InviteForm {
  email: string;
  name: string;
  password: string;
}

export function AdminsPage() {
  const dispatch = useAppDispatch();
  const admins = useAppSelector((state) => state.adminsReducer.admins);
  const meta = useAppSelector((state) => state.adminsReducer.meta);
  const listError = useAppSelector((state) => state.adminsReducer.listError);
  const isListLoading = useAppSelector(
    (state) => state.adminsReducer.listLoading,
  );
  const isInviting = useAppSelector(
    (state) => state.adminsReducer.createLoading,
  );
  const isDeleting = useAppSelector(
    (state) => state.adminsReducer.deleteLoading,
  );
  const { page, setPage } = usePageParam();
  const { searchTerm } = usePageActionParams();

  const [reloadCount, setReloadCount] = useState(0);
  const [dialog, setDialog] = useState<AdminDialog | null>(null);
  const [target, setTarget] = useState<AdminUserDto | null>(null);

  const inviteForm = useForm<InviteForm>({
    mode: "onTouched",
    defaultValues: {
      email: "",
      name: "",
      password: "",
    },
  });
  const {
    errors: inviteErrors,
    touchedFields: inviteTouched,
    isValid: isInviteValid,
  } = inviteForm.formState;

  useEffect(() => {
    const promise = dispatch(
      listAdmins({
        page,
        take: ADMINS_PAGE_SIZE,
        search: searchTerm,
      }),
    );

    return () => promise.abort();
  }, [dispatch, page, searchTerm, reloadCount]);

  const closeDialog = () => {
    setDialog(null);
    setTarget(null);
  };

  const reload = () => setReloadCount((count) => count + 1);

  const openInvite = () => {
    inviteForm.reset();
    setDialog(ADMIN_DIALOG.INVITE);
  };

  const openDelete = (admin: AdminUserDto) => {
    setTarget(admin);
    setDialog(ADMIN_DIALOG.DELETE);
  };

  const onInvite = async ({ email, name, password }: InviteForm) => {
    try {
      await dispatch(
        createAdmin({
          email,
          password,
          name: name || undefined,
        }),
      ).unwrap();
      notifySuccess(format(text.admins.invite.done, { email }));
      closeDialog();
      if (page > FIRST_PAGE) setPage(FIRST_PAGE);
      else reload();
    } catch (error) {
      notifyFailure(error, text.admins.invite.failed);
    }
  };

  const onDelete = async () => {
    if (!target) return;

    const name = target.name ?? target.email;

    try {
      await dispatch(deleteAdmin(target.id)).unwrap();
      notifySuccess(format(text.admins.remove.done, { name }));
      closeDialog();
      if (admins.length === 1 && page > FIRST_PAGE) setPage(page - 1);
      else reload();
    } catch (error) {
      notifyFailure(error, text.admins.remove.failed);
    }
  };

  const columns: Column<AdminUserDto>[] = [
    {
      key: "name",
      width: ADMINS_COLUMN_WIDTH.NAME,
      header: text.admins.columns.name,
      render: (admin) => admin.name ?? text.common.empty,
    },
    {
      key: "email",
      width: ADMINS_COLUMN_WIDTH.EMAIL,
      header: text.admins.columns.email,
      render: (admin) => admin.email,
    },
    {
      key: "role",
      width: ADMINS_COLUMN_WIDTH.ROLE,
      header: text.admins.columns.role,
      render: (admin) => formatAdminRole(admin),
    },
    {
      key: "createdAt",
      width: ADMINS_COLUMN_WIDTH.CREATED,
      header: text.admins.columns.created,
      render: (admin) => formatDateTime(admin.createdAt),
    },
  ];

  return (
    <div className="page-stack">
      <PageHeader
        title={text.admins.title}
        subtitle={text.admins.description}
        actions={
          <Button variant="primary" onClick={openInvite}>
            {text.admins.newAdmin}
          </Button>
        }
      />

      <PageActions search={{ criteria: text.admins.searchCriteria }} />

      <Table
        columns={columns}
        rows={admins}
        getRowKey={(admin) => String(admin.id)}
        isLoading={isListLoading}
        error={listError}
        emptyMessage={
          searchTerm
            ? format(text.admins.emptyFiltered, { search: searchTerm })
            : text.admins.empty
        }
        actions={(admin) =>
          admin.role === ADMIN_ROLE.SUPER_ADMIN
            ? []
            : [
                {
                  icon: <TrashIcon />,
                  label: text.admins.delete,
                  tone: "danger",
                  onClick: () => openDelete(admin),
                },
              ]
        }
      />

      <Pagination totalPages={meta?.pageCount ?? 0} />

      {dialog === ADMIN_DIALOG.INVITE && (
        <Modal
          size={MODAL_SIZE.WIDE}
          title={text.admins.invite.title}
          onClose={closeDialog}
        >
          <form
            className="modal-form"
            onSubmit={inviteForm.handleSubmit(onInvite)}
            noValidate
          >
            <div className="modal-form__body">
              <div className="modal-form__grid">
                <TextField
                  id="invite-email"
                  required
                  label={text.admins.invite.email}
                  type="email"
                  error={
                    inviteTouched.email
                      ? inviteErrors.email?.message
                      : undefined
                  }
                  autoComplete="off"
                  autoFocus
                  {...inviteForm.register("email", {
                    required: text.validation.required,
                    pattern: {
                      value: REGEX_PATTERN.EMAIL,
                      message: text.validation.email,
                    },
                    setValueAs: (value: string) => value.trim(),
                  })}
                />

                <TextField
                  id="invite-name"
                  label={text.admins.invite.name}
                  error={
                    inviteTouched.name
                      ? inviteErrors.name?.message
                      : undefined
                  }
                  maxLength={FIELD_LIMITS.nameMax}
                  {...inviteForm.register("name", {
                    setValueAs: (value: string) => value.trim(),
                  })}
                />

                <PasswordField
                  id="invite-password"
                  required
                  label={text.admins.invite.password}
                  hint={passwordComplexityHint()}
                  error={
                    inviteTouched.password
                      ? inviteErrors.password?.message
                      : undefined
                  }
                  autoComplete="new-password"
                  maxLength={FIELD_LIMITS.passwordMax}
                  {...inviteForm.register("password", {
                    required: text.validation.required,
                    validate: (value) =>
                      describeNewPasswordProblem(value) ?? true,
                  })}
                />
              </div>
            </div>

            <div className="modal-form__footer">
              <Button
                variant="outline"
                onClick={closeDialog}
                disabled={isInviting}
              >
                {text.common.cancel}
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isInviting || !isInviteValid}
              >
                {isInviting ? text.common.creating : text.admins.invite.submit}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {dialog === ADMIN_DIALOG.DELETE && target && (
        <Modal
          icon={<TrashIcon />}
          tone="danger"
          title={text.admins.remove.title}
          description={format(text.admins.remove.description, {
            name: target.name ?? target.email,
          })}
          onClose={closeDialog}
        >
          <div className="modal-actions">
            <Button
              variant="outline"
              onClick={closeDialog}
              disabled={isDeleting}
            >
              {text.common.cancel}
            </Button>
            <Button
              variant="danger-solid"
              onClick={() => void onDelete()}
              disabled={isDeleting}
            >
              {text.admins.remove.submit}
            </Button>
          </div>
        </Modal>
      )}

    </div>
  );
}
