import { useEffect, useState } from "react";
import {
  SUBMISSION_LANGUAGES,
  type ContactRequestDto,
} from "../api/types";
import { TrashIcon } from "../components/icons";
import { Modal } from "../components/Modal";
import { PageActions } from "../components/PageActions";
import { PageHeader } from "../components/PageHeader";
import { Pagination } from "../components/Pagination";
import { SidePanel } from "../components/SidePanel";
import { Table, type Column } from "../components/Table";
import { TruncatedText } from "../components/TruncatedText";
import { Button } from "../components/ui";
import { usePageActionParams } from "../hooks/usePageActionParams";
import { usePageParam } from "../hooks/usePageParam";
import { format, text } from "../i18n";
import {
  CREATED_FROM_SEARCH_PARAM,
  CREATED_TO_SEARCH_PARAM,
  FIRST_PAGE,
  LANGUAGE_SEARCH_PARAM,
} from "../lib/constants";
import { contentLanguageName } from "../lib/content-languages";
import { endOfDayIso, startOfDayIso } from "../lib/date";
import { formatDateTime } from "../lib/format";
import { notifyFailure, notifySuccess } from "../lib/toast";
import {
  deleteContactRequest,
  listContactRequests,
} from "../redux/actions/contact-requests";
import { useAppDispatch, useAppSelector } from "../redux/store";
import {
  CONTACT_REQUESTS_COLUMN_WIDTH,
  CONTACT_REQUESTS_PAGE_SIZE,
} from "./constants";

const LANGUAGE_OPTIONS = [
  { value: "", label: text.contactRequests.allLanguages },
  ...SUBMISSION_LANGUAGES.map((language) => ({
    value: language,
    label: contentLanguageName(language),
  })),
];

const { details } = text.contactRequests;

export function ContactRequestsPage() {
  const dispatch = useAppDispatch();
  const requests = useAppSelector(
    (state) => state.contactRequestsReducer.items,
  );
  const meta = useAppSelector((state) => state.contactRequestsReducer.meta);
  const listError = useAppSelector(
    (state) => state.contactRequestsReducer.listError,
  );
  const isListLoading = useAppSelector(
    (state) => state.contactRequestsReducer.listLoading,
  );
  const isDeleting = useAppSelector(
    (state) => state.contactRequestsReducer.deleteLoading,
  );

  const { page, setPage } = usePageParam();
  const { searchTerm, getFilter } = usePageActionParams();
  const language = getFilter(LANGUAGE_SEARCH_PARAM);
  const createdFrom = startOfDayIso(getFilter(CREATED_FROM_SEARCH_PARAM));
  const createdTo = endOfDayIso(getFilter(CREATED_TO_SEARCH_PARAM));
  const isFiltered = Boolean(
    searchTerm || language || createdFrom || createdTo,
  );

  const [reloadCount, setReloadCount] = useState(0);
  const [opened, setOpened] = useState<ContactRequestDto | null>(null);
  const [target, setTarget] = useState<ContactRequestDto | null>(null);

  useEffect(() => {
    const promise = dispatch(
      listContactRequests({
        page,
        take: CONTACT_REQUESTS_PAGE_SIZE,
        search: searchTerm,
        language,
        createdFrom,
        createdTo,
      }),
    );

    return () => promise.abort();
  }, [
    dispatch,
    page,
    searchTerm,
    language,
    createdFrom,
    createdTo,
    reloadCount,
  ]);

  const closeDelete = () => setTarget(null);

  const onDelete = async () => {
    if (!target) return;

    try {
      await dispatch(deleteContactRequest(target.id)).unwrap();
      notifySuccess(text.contactRequests.remove.done);
      closeDelete();
      setOpened(null);
      if (requests.length === 1 && page > FIRST_PAGE) setPage(page - 1);
      else setReloadCount((count) => count + 1);
    } catch (error) {
      notifyFailure(error, text.contactRequests.remove.failed);
    }
  };

  const columns: Column<ContactRequestDto>[] = [
    {
      key: "name",
      width: CONTACT_REQUESTS_COLUMN_WIDTH.NAME,
      header: text.contactRequests.columns.name,
      render: (request) => request.name,
    },
    {
      key: "phone",
      width: CONTACT_REQUESTS_COLUMN_WIDTH.PHONE,
      header: text.contactRequests.columns.phone,
      render: (request) => request.phone,
    },
    {
      key: "message",
      width: CONTACT_REQUESTS_COLUMN_WIDTH.MESSAGE,
      header: text.contactRequests.columns.message,
      render: (request) => <TruncatedText value={request.message} />,
    },
    {
      key: "createdAt",
      width: CONTACT_REQUESTS_COLUMN_WIDTH.CREATED,
      header: text.contactRequests.columns.created,
      render: (request) => formatDateTime(request.createdAt),
    },
  ];

  const facts = opened && [
    [details.name, opened.name],
    [details.phone, opened.phone],
    [details.email, opened.email ?? text.common.empty],
    [details.language, contentLanguageName(opened.language)],
    [details.page, opened.pageUrl ?? opened.sourcePage],
    [details.created, formatDateTime(opened.createdAt)],
    [details.message, opened.message],
  ];

  return (
    <div className="page-stack">
      <PageHeader
        title={text.contactRequests.title}
        subtitle={text.contactRequests.description}
      />

      <PageActions
        search={{ criteria: text.contactRequests.searchCriteria }}
        filters={[
          {
            param: LANGUAGE_SEARCH_PARAM,
            label: text.contactRequests.language,
            options: LANGUAGE_OPTIONS,
          },
        ]}
        dateFilter={{
          label: text.contactRequests.dateRange,
          fromParam: CREATED_FROM_SEARCH_PARAM,
          toParam: CREATED_TO_SEARCH_PARAM,
          disableFuture: true,
        }}
      />

      <Table
        columns={columns}
        rows={requests}
        getRowKey={(request) => String(request.id)}
        getRowLabel={(request) =>
          format(text.contactRequests.open, { name: request.name })
        }
        onRowClick={setOpened}
        isLoading={isListLoading}
        error={listError}
        emptyMessage={
          isFiltered
            ? text.contactRequests.emptyFiltered
            : text.contactRequests.empty
        }
        actions={(request) => [
          {
            icon: <TrashIcon />,
            label: text.contactRequests.delete,
            tone: "danger",
            onClick: () => setTarget(request),
          },
        ]}
      />

      <Pagination totalPages={meta?.pageCount ?? 0} />

      {opened && facts && (
        <SidePanel
          title={format(details.title, { id: opened.id })}
          onClose={() => setOpened(null)}
        >
          <dl className="facts">
            {facts.map(([label, value]) => (
              <div key={label} className="facts__row">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Button variant="danger-outline" onClick={() => setTarget(opened)}>
            <TrashIcon />
            {text.contactRequests.delete}
          </Button>
        </SidePanel>
      )}

      {target && (
        <Modal
          icon={<TrashIcon />}
          tone="danger"
          title={text.contactRequests.remove.title}
          description={format(text.contactRequests.remove.description, {
            name: target.name,
          })}
          onClose={closeDelete}
        >
          <div className="modal-actions">
            <Button
              variant="outline"
              onClick={closeDelete}
              disabled={isDeleting}
            >
              {text.common.cancel}
            </Button>
            <Button
              variant="danger-solid"
              onClick={() => void onDelete()}
              disabled={isDeleting}
            >
              {text.contactRequests.remove.submit}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
