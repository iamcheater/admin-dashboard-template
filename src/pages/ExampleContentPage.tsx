import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  FIELD_LIMITS,
  MEDIA_LIMITS,
  UPLOAD_PURPOSE,
} from "../api/constants";
import type { ExampleContentDto, TranslatedText } from "../api/types";
import { MODAL_SIZE } from "../components/constants";
import { EditIcon, TrashIcon } from "../components/icons";
import { ImageUpload } from "../components/ImageUpload";
import { Modal } from "../components/Modal";
import { PageActions } from "../components/PageActions";
import { PageHeader } from "../components/PageHeader";
import { Pagination } from "../components/Pagination";
import { Table, type Column } from "../components/Table";
import { TranslatedTextField } from "../components/TranslatedTextField";
import { Button, TextField } from "../components/ui";
import { useMediaUpload } from "../hooks/useMediaUpload";
import { usePageActionParams } from "../hooks/usePageActionParams";
import { usePageParam } from "../hooks/usePageParam";
import { format, text } from "../i18n";
import { FIRST_PAGE } from "../lib/constants";
import { formatDateTime } from "../lib/format";
import { notifyFailure, notifySuccess } from "../lib/toast";
import {
  buildTranslatedTextPatch,
  pickTranslation,
  toTranslatedTextFormValue,
  validateTranslatedText,
} from "../lib/translated-text";
import {
  createExampleContent,
  deleteExampleContent,
  listExampleContent,
  updateExampleContent,
} from "../redux/actions/example-content";
import { useAppDispatch, useAppSelector } from "../redux/store";
import {
  EXAMPLE_CONTENT_COLUMN_WIDTH,
  EXAMPLE_CONTENT_DIALOG,
  EXAMPLE_CONTENT_PAGE_SIZE,
  type ExampleContentDialog,
} from "./constants";

interface ExampleContentForm {
  title: TranslatedText;
  description: TranslatedText;
  imageKey: string | null;
  position: number;
  isActive: boolean;
}

const TITLE_RULES = { required: true, maxLength: FIELD_LIMITS.contentTitleMax };
const DESCRIPTION_RULES = { maxLength: FIELD_LIMITS.contentTextMax };

const POSITION_MESSAGE = format(text.validation.wholeNumber, {
  min: 0,
  max: FIELD_LIMITS.positionMax,
});

const toFormValues = (item: ExampleContentDto | null): ExampleContentForm => ({
  title: toTranslatedTextFormValue(item?.title),
  description: toTranslatedTextFormValue(item?.description),
  imageKey: item?.imageKey ?? null,
  position: item?.position ?? 0,
  isActive: item?.isActive ?? true,
});

export function ExampleContentPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.exampleContentReducer.items);
  const meta = useAppSelector((state) => state.exampleContentReducer.meta);
  const listError = useAppSelector(
    (state) => state.exampleContentReducer.listError,
  );
  const isListLoading = useAppSelector(
    (state) => state.exampleContentReducer.listLoading,
  );
  const isCreating = useAppSelector(
    (state) => state.exampleContentReducer.createLoading,
  );
  const isUpdating = useAppSelector(
    (state) => state.exampleContentReducer.updateLoading,
  );
  const isDeleting = useAppSelector(
    (state) => state.exampleContentReducer.deleteLoading,
  );
  const isUploading = useAppSelector(
    (state) => state.mediaReducer.uploadsInProgress > 0,
  );
  const uploadImage = useMediaUpload(UPLOAD_PURPOSE.EXAMPLE_IMAGE);

  const { page, setPage } = usePageParam();
  const { searchTerm } = usePageActionParams();

  const [reloadCount, setReloadCount] = useState(0);
  const [dialog, setDialog] = useState<ExampleContentDialog | null>(null);
  const [target, setTarget] = useState<ExampleContentDto | null>(null);

  const form = useForm<ExampleContentForm>({
    mode: "onTouched",
    defaultValues: toFormValues(null),
  });
  const { errors, touchedFields, isValid, isDirty, isSubmitted } =
    form.formState;
  const isSaving = isCreating || isUpdating;

  useEffect(() => {
    const promise = dispatch(
      listExampleContent({
        page,
        take: EXAMPLE_CONTENT_PAGE_SIZE,
        search: searchTerm,
      }),
    );

    return () => promise.abort();
  }, [dispatch, page, searchTerm, reloadCount]);

  const reload = () => setReloadCount((count) => count + 1);

  const closeDialog = () => {
    setDialog(null);
    setTarget(null);
  };

  const openForm = (item: ExampleContentDto | null) => {
    form.reset(toFormValues(item));
    setTarget(item);
    setDialog(EXAMPLE_CONTENT_DIALOG.FORM);
  };

  const openDelete = (item: ExampleContentDto) => {
    setTarget(item);
    setDialog(EXAMPLE_CONTENT_DIALOG.DELETE);
  };

  const onSave = async (values: ExampleContentForm) => {
    const body = {
      ...values,
      title: buildTranslatedTextPatch(target?.title, values.title),
      description: buildTranslatedTextPatch(
        target?.description,
        values.description,
      ),
    };

    try {
      if (target) {
        await dispatch(updateExampleContent({ id: target.id, body })).unwrap();
        notifySuccess(text.exampleContent.form.updated);
      } else {
        await dispatch(createExampleContent(body)).unwrap();
        notifySuccess(text.exampleContent.form.created);
      }
      closeDialog();
      reload();
    } catch (error) {
      notifyFailure(error, text.exampleContent.form.failed);
    }
  };

  const onDelete = async () => {
    if (!target) return;

    try {
      await dispatch(deleteExampleContent(target.id)).unwrap();
      notifySuccess(
        format(text.exampleContent.remove.done, {
          title: pickTranslation(target.title),
        }),
      );
      closeDialog();
      if (items.length === 1 && page > FIRST_PAGE) setPage(page - 1);
      else reload();
    } catch (error) {
      notifyFailure(error, text.exampleContent.remove.failed);
    }
  };

  const columns: Column<ExampleContentDto>[] = [
    {
      key: "title",
      width: EXAMPLE_CONTENT_COLUMN_WIDTH.TITLE,
      header: text.exampleContent.columns.title,
      render: (item) => pickTranslation(item.title),
    },
    {
      key: "position",
      width: EXAMPLE_CONTENT_COLUMN_WIDTH.POSITION,
      header: text.exampleContent.columns.position,
      render: (item) => item.position,
    },
    {
      key: "status",
      width: EXAMPLE_CONTENT_COLUMN_WIDTH.STATUS,
      header: text.exampleContent.columns.status,
      render: (item) =>
        item.isActive
          ? text.exampleContent.active
          : text.exampleContent.inactive,
    },
    {
      key: "updatedAt",
      width: EXAMPLE_CONTENT_COLUMN_WIDTH.UPDATED,
      header: text.exampleContent.columns.updated,
      render: (item) => formatDateTime(item.updatedAt),
    },
  ];

  return (
    <div className="page-stack">
      <PageHeader
        title={text.exampleContent.title}
        subtitle={text.exampleContent.description}
        actions={
          <Button variant="primary" onClick={() => openForm(null)}>
            {text.exampleContent.newItem}
          </Button>
        }
      />

      <PageActions search={{ criteria: text.exampleContent.searchCriteria }} />

      <Table
        columns={columns}
        rows={items}
        getRowKey={(item) => String(item.id)}
        isLoading={isListLoading}
        error={listError}
        emptyMessage={
          searchTerm
            ? format(text.exampleContent.emptyFiltered, { search: searchTerm })
            : text.exampleContent.empty
        }
        actions={(item) => [
          {
            icon: <EditIcon />,
            label: text.exampleContent.edit,
            onClick: () => openForm(item),
          },
          {
            icon: <TrashIcon />,
            label: text.exampleContent.delete,
            tone: "danger",
            onClick: () => openDelete(item),
          },
        ]}
      />

      <Pagination totalPages={meta?.pageCount ?? 0} />

      {dialog === EXAMPLE_CONTENT_DIALOG.FORM && (
        <Modal
          size={MODAL_SIZE.WIDE}
          title={
            target
              ? text.exampleContent.form.editTitle
              : text.exampleContent.form.createTitle
          }
          onClose={closeDialog}
        >
          <form
            className="modal-form"
            onSubmit={form.handleSubmit(onSave)}
            noValidate
          >
            <div className="modal-form__body">
              <Controller
                name="title"
                control={form.control}
                rules={{ validate: validateTranslatedText(TITLE_RULES) }}
                render={({ field, fieldState }) => (
                  <TranslatedTextField
                    id="example-title"
                    label={text.exampleContent.form.title}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    showErrors={fieldState.isTouched || isSubmitted}
                    {...TITLE_RULES}
                  />
                )}
              />

              <Controller
                name="description"
                control={form.control}
                rules={{ validate: validateTranslatedText(DESCRIPTION_RULES) }}
                render={({ field, fieldState }) => (
                  <TranslatedTextField
                    id="example-description"
                    label={text.exampleContent.form.description}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    showErrors={fieldState.isTouched || isSubmitted}
                    multiline
                    {...DESCRIPTION_RULES}
                  />
                )}
              />

              <Controller
                name="imageKey"
                control={form.control}
                render={({ field }) => (
                  <ImageUpload
                    id="example-image"
                    label={text.exampleContent.form.image}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    upload={uploadImage}
                    limits={MEDIA_LIMITS[UPLOAD_PURPOSE.EXAMPLE_IMAGE]}
                    previewSrc={target?.imageUrl ?? undefined}
                  />
                )}
              />

              <TextField
                id="example-position"
                type="number"
                min={0}
                max={FIELD_LIMITS.positionMax}
                label={text.exampleContent.form.position}
                hint={text.exampleContent.form.positionHint}
                error={
                  touchedFields.position ? errors.position?.message : undefined
                }
                {...form.register("position", {
                  valueAsNumber: true,
                  validate: (value) =>
                    (Number.isInteger(value) &&
                      value >= 0 &&
                      value <= FIELD_LIMITS.positionMax) ||
                    POSITION_MESSAGE,
                })}
              />

              <label className="checkbox">
                <input type="checkbox" {...form.register("isActive")} />
                {text.exampleContent.form.isActive}
              </label>
            </div>

            <div className="modal-form__footer">
              <Button
                variant="outline"
                onClick={closeDialog}
                disabled={isSaving}
              >
                {text.common.cancel}
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isSaving || isUploading || !isValid || !isDirty}
              >
                {isSaving ? text.common.saving : text.common.save}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {dialog === EXAMPLE_CONTENT_DIALOG.DELETE && target && (
        <Modal
          icon={<TrashIcon />}
          tone="danger"
          title={text.exampleContent.remove.title}
          description={format(text.exampleContent.remove.description, {
            title: pickTranslation(target.title),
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
              {text.exampleContent.remove.submit}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
