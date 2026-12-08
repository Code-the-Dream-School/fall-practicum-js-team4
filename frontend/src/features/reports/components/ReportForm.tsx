import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { ReportType } from '../../../types/reports';
import { PhotoUpload } from './PhotoUpload';
import { LocationFields } from './LocationFields';
import { FilterSelect } from './FilterSelect';
interface ReportFormProps {
  reportType: ReportType;
  initialValues?: Partial<ReportFormValues>;
  onSubmit: (values: ReportFormValues, photos: File[]) => Promise<void>;
  isSaving?: boolean;
  isSubmitted?: boolean;
  submitLabel?: string;
  showPhotoUpload?: boolean;
  maxPhotos?: number;
}

export interface ReportFormValues {
  petName: string;
  breed?: string;
  distinctiveFeatures?: string;
  petType: 'DOG' | 'CAT' | 'BIRD' | 'OTHER';
  color: string;
  size: 'SMALL' | 'MEDIUM' | 'LARGE';
  gender: 'MALE' | 'FEMALE' | 'UNKNOWN';
  eventDate: string;
  contactInfo?: string;
  zipCode: string;
  city: string;
  state: string;
}

function validateEventDate(value: string) {
  const date = Date.parse(`${value}T00:00:00`);

  return (
    (Number.isFinite(date) && date <= Date.now()) ||
    'Enter a valid date that is not in the future'
  );
}

export function ReportForm({
  reportType,
  initialValues,
  onSubmit,
  isSaving = false,
  isSubmitted = false,
  submitLabel = 'Submit Report',
  showPhotoUpload = true,
  maxPhotos = 5,
}: ReportFormProps) {
  const form = useForm<ReportFormValues>({ defaultValues: initialValues });
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const [photos, setPhotos] = useState<File[]>([]);

  return (
    <form
      onSubmit={handleSubmit((values) => onSubmit(values, photos))}
      noValidate
    >
      <h2 className="report-form__section-title">1. Pet Details</h2>
      <div>
        <label htmlFor="report-pet-name">Pet Name (optional)</label>
        <input
          id="report-pet-name"
          type="text"
          maxLength={100}
          {...register('petName')}
        />
      </div>
      <div>
        <label htmlFor="report-breed">Breed (optional)</label>
        <input
          id="report-breed"
          type="text"
          maxLength={100}
          aria-invalid={Boolean(errors.breed)}
          aria-describedby={errors.breed ? 'report-breed-error' : undefined}
          {...register('breed', {
            maxLength: {
              value: 100,
              message: 'Breed must be 100 characters or fewer',
            },
          })}
        />
        {errors.breed && (
          <p id="report-breed-error" role="alert">
            {errors.breed.message}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="report-pet-type">Pet Type (required)</label>
        <Controller
          name="petType"
          control={control}
          rules={{ required: 'Pet type is required' }}
          render={({ field }) => (
            <FilterSelect<ReportFormValues['petType']>
              id="report-pet-type"
              name={field.name}
              label="Pet Type (required)"
              placeholder="Select a pet"
              value={field.value}
              options={[
                { value: 'DOG', label: 'Dog' },
                { value: 'CAT', label: 'Cat' },
                { value: 'BIRD', label: 'Bird' },
                { value: 'OTHER', label: 'Other' },
              ]}
              onChange={field.onChange}
              onBlur={field.onBlur}
              inputRef={field.ref}
              required
              invalid={Boolean(errors.petType)}
              describedBy={errors.petType ? 'report-pet-type-error' : undefined}
            />
          )}
        />
        {errors.petType && (
          <p id="report-pet-type-error" role="alert">
            {errors.petType.message}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="report-color">Color (required)</label>
        <input
          id="report-color"
          type="text"
          aria-required="true"
          aria-invalid={Boolean(errors.color)}
          aria-describedby={errors.color ? 'report-color-error' : undefined}
          {...register('color', {
            required: 'Color is required',
            validate: (value) =>
              value.trim().length > 0 || 'Color cannot be blank',
            maxLength: {
              value: 100,
              message: 'Color must be 100 characters or fewer',
            },
          })}
        />
        {errors.color && (
          <p id="report-color-error" role="alert">
            {errors.color.message}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="report-size">Size (required)</label>
        <Controller
          name="size"
          control={control}
          rules={{ required: 'Size is required' }}
          render={({ field }) => (
            <FilterSelect<ReportFormValues['size']>
              id="report-size"
              name={field.name}
              label="Size (required)"
              placeholder="Select a size"
              value={field.value}
              options={[
                { value: 'SMALL', label: 'Small' },
                { value: 'MEDIUM', label: 'Medium' },
                { value: 'LARGE', label: 'Large' },
              ]}
              onChange={field.onChange}
              onBlur={field.onBlur}
              inputRef={field.ref}
              required
              invalid={Boolean(errors.size)}
              describedBy={errors.size ? 'report-size-error' : undefined}
            />
          )}
        />
        {errors.size && (
          <p id="report-size-error" role="alert">
            {errors.size.message}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="report-gender">Gender (required)</label>
        <Controller
          name="gender"
          control={control}
          rules={{ required: 'Gender is required' }}
          render={({ field }) => (
            <FilterSelect<ReportFormValues['gender']>
              id="report-gender"
              name={field.name}
              label="Gender (required)"
              placeholder="Select a gender"
              value={field.value}
              options={[
                { value: 'MALE', label: 'Male' },
                { value: 'FEMALE', label: 'Female' },
                { value: 'UNKNOWN', label: 'Unknown' },
              ]}
              onChange={field.onChange}
              onBlur={field.onBlur}
              inputRef={field.ref}
              required
              invalid={Boolean(errors.gender)}
              describedBy={errors.gender ? 'report-gender-error' : undefined}
            />
          )}
        />
        {errors.gender && (
          <p id="report-gender-error" role="alert">
            {errors.gender.message}
          </p>
        )}
      </div>
      <div className="report-form__full-width">
        <label htmlFor="report-distinctive-features">
          Distinctive Features (optional)
        </label>
        <textarea
          id="report-distinctive-features"
          rows={4}
          maxLength={1000}
          placeholder="Describe unique markings, scars, or other identifying features"
          aria-invalid={Boolean(errors.distinctiveFeatures)}
          aria-describedby={
            errors.distinctiveFeatures
              ? 'report-distinctive-features-error'
              : undefined
          }
          {...register('distinctiveFeatures', {
            maxLength: {
              value: 1000,
              message: 'Distinctive features must be 1000 characters or fewer',
            },
          })}
        />
        {errors.distinctiveFeatures && (
          <p id="report-distinctive-features-error" role="alert">
            {errors.distinctiveFeatures.message}
          </p>
        )}
      </div>
      <h2 className="report-form__section-title">2. Date &amp; Location</h2>
      <div>
        <label htmlFor="report-event-date">
          {reportType === 'LOST' ? 'Date Lost' : 'Date Found'} (required)
        </label>
        <input
          id="report-event-date"
          type="date"
          aria-required="true"
          aria-invalid={Boolean(errors.eventDate)}
          aria-describedby={
            errors.eventDate ? 'report-event-date-error' : undefined
          }
          {...register('eventDate', {
            required: 'Date is required',
            validate: validateEventDate,
          })}
        />
        {errors.eventDate && (
          <p id="report-event-date-error" role="alert">
            {errors.eventDate.message}
          </p>
        )}
      </div>
      <LocationFields form={form} />

      <h2 className="report-form__section-title">3. Contact Information</h2>

      <div className="report-form__full-width">
        <label htmlFor="report-contact-info">
          Contact Information (optional)
        </label>
        <input
          id="report-contact-info"
          type="text"
          maxLength={255}
          placeholder="Email address or phone number"
          aria-invalid={Boolean(errors.contactInfo)}
          aria-describedby={
            errors.contactInfo
              ? 'report-contact-info-hint report-contact-info-error'
              : 'report-contact-info-hint'
          }
          {...register('contactInfo', {
            maxLength: {
              value: 255,
              message: 'Contact information must be 255 characters or fewer',
            },
          })}
        />
        <p id="report-contact-info-hint" className="report-form_hint">
          Visible to signed-in users while the report is active, so{' '}
          {reportType === 'LOST' ? 'finders' : "the pet's owner"} can reach you.
        </p>
        {errors.contactInfo && (
          <p id="report-contact-info-error" role="alert">
            {errors.contactInfo.message}
          </p>
        )}
      </div>

      {showPhotoUpload && (
        <div className="report-form__full-width">
          <PhotoUpload
            photos={photos}
            onChange={setPhotos}
            maxPhotos={maxPhotos}
            disabled={isSubmitting || isSaving || isSubmitted}
          />
        </div>
      )}

      <button type="submit" disabled={isSubmitting || isSaving || isSubmitted}>
        {isSubmitted
          ? 'Submitted'
          : isSubmitting || isSaving
            ? submitLabel === 'Save Changes'
              ? 'Saving...'
              : 'Submitting...'
            : submitLabel}
      </button>
    </form>
  );
}
