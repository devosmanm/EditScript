import type { SchemaView } from '../model/view-types';
import { SafeText } from './SafeText';

type Props = {
  schema: SchemaView;
  /** Opens a named schema from the schemas list. */
  onOpenSchema: (name: string) => void;
};

/** One schema as a nested list: its type, notes and constraints, then its parts. */
export function SchemaTree({ schema, onOpenSchema }: Props) {
  return (
    <div className="space-y-2 text-sm">
      <SchemaSummary schema={schema} onOpenSchema={onOpenSchema} />
      <SchemaChildren schema={schema} onOpenSchema={onOpenSchema} />
    </div>
  );
}

function TypeLine({ schema, onOpenSchema }: Props) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {schema.ref && (
        <button
          type="button"
          onClick={() => onOpenSchema(schema.ref as string)}
          className="link font-mono text-xs font-medium"
          aria-label={`Open the ${schema.ref} schema`}
        >
          {schema.ref}
        </button>
      )}
      {(!schema.ref || schema.type !== schema.ref) && (
        <code className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">
          {schema.type}
          {schema.format ? ` (${schema.format})` : ''}
        </code>
      )}
      {schema.nullable && <span className="rounded bg-surface-muted px-1.5 text-xs">nullable</span>}
      {schema.deprecated && (
        <span className="rounded bg-warning-soft px-1.5 text-xs text-warning">deprecated</span>
      )}
      {schema.readOnly && (
        <span className="rounded bg-surface-muted px-1.5 text-xs">read only</span>
      )}
      {schema.writeOnly && (
        <span className="rounded bg-surface-muted px-1.5 text-xs">write only</span>
      )}
    </span>
  );
}

function SchemaSummary({ schema, onOpenSchema }: Props) {
  return (
    <div className="space-y-1">
      <TypeLine schema={schema} onOpenSchema={onOpenSchema} />
      <SafeText text={schema.description} className="text-fg-secondary" />
      {schema.note && <p className="notice notice-warning text-xs">{schema.note}</p>}
      {schema.enumValues && (
        <p className="text-xs">
          <span className="text-fg-secondary">Allowed values: </span>
          {schema.enumValues.map((value, index) => (
            <code key={index} className="mr-1 rounded bg-surface-muted px-1 py-0.5">
              {value}
            </code>
          ))}
        </p>
      )}
      {schema.constraints.length > 0 && (
        <p className="text-xs text-fg-secondary">{schema.constraints.join(' · ')}</p>
      )}
      {schema.defaultValue !== undefined && (
        <p className="text-xs">
          <span className="text-fg-secondary">Default: </span>
          <code className="rounded bg-surface-muted px-1 py-0.5">{schema.defaultValue}</code>
        </p>
      )}
      {schema.example !== undefined && (
        <p className="text-xs">
          <span className="text-fg-secondary">Example: </span>
          <code className="rounded bg-surface-muted px-1 py-0.5">{schema.example}</code>
        </p>
      )}
    </div>
  );
}

function SchemaChildren({ schema, onOpenSchema }: Props) {
  return (
    <>
      {schema.variants && (
        <div>
          <p className="text-xs font-medium text-fg-secondary">
            {schema.variants.kind === 'allOf'
              ? 'All of'
              : schema.variants.kind === 'oneOf'
                ? 'One of'
                : 'Any of'}
          </p>
          <ul className="mt-1 space-y-2 border-l border-line pl-3">
            {schema.variants.schemas.map((variant, index) => (
              <li key={index}>
                <SchemaTree schema={variant} onOpenSchema={onOpenSchema} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {schema.properties && schema.properties.length > 0 && (
        <div>
          <p className="text-xs font-medium text-fg-secondary">Properties</p>
          <ul className="mt-1 space-y-3 border-l border-line pl-3">
            {schema.properties.map((property) => (
              <li key={property.name}>
                <div className="flex flex-wrap items-center gap-2">
                  <code className="font-mono text-sm font-medium">{property.name}</code>
                  {property.required && (
                    <span className="rounded bg-danger-soft px-1.5 text-xs text-danger">
                      required
                    </span>
                  )}
                </div>
                <div className="mt-1">
                  <SchemaTree schema={property.schema} onOpenSchema={onOpenSchema} />
                </div>
              </li>
            ))}
          </ul>
          {schema.propertiesCut ? (
            <p className="field-hint mt-1 text-xs">
              {schema.propertiesCut} more properties are not shown.
            </p>
          ) : null}
        </div>
      )}
      {schema.additionalProperties && (
        <div>
          <p className="text-xs font-medium text-fg-secondary">Other properties</p>
          <div className="mt-1 border-l border-line pl-3">
            {schema.additionalProperties === 'any' ? (
              <p className="text-xs">Any value.</p>
            ) : (
              <SchemaTree schema={schema.additionalProperties} onOpenSchema={onOpenSchema} />
            )}
          </div>
        </div>
      )}
      {schema.items && (
        <div>
          <p className="text-xs font-medium text-fg-secondary">Items</p>
          <div className="mt-1 border-l border-line pl-3">
            <SchemaTree schema={schema.items} onOpenSchema={onOpenSchema} />
          </div>
        </div>
      )}
    </>
  );
}
