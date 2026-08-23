import { Box, Chip, FormControl, InputLabel, MenuItem, OutlinedInput, Select, SelectChangeEvent } from '@mui/material';
import React, { Ref } from 'react';
import useTags from '../api/tag/tag.ts';
import Tag from '../model/Tag.ts';
import { SxProps } from '@mui/system';
import { Theme } from '@mui/material/styles';
import { ComponentType } from './ComponentType.ts';
import Spinner from './Spinner.tsx';
import { useTranslation } from 'react-i18next';
import ErrorText from './ErrorText.tsx';

interface TagControlProps {
  sx?: SxProps<Theme>;
  name?: string;
  disabled?: boolean;
  label: string;
  onChange: (type: ComponentType, name: string, value: Tag[]) => void;
  selectedTags: Tag[];
  inputRef?: Ref<HTMLInputElement>;
  autoFocus?: boolean;
}

function TagControl({
  sx,
  name,
  disabled,
  label,
  onChange,
  selectedTags,
  inputRef,
  autoFocus,
}: Readonly<TagControlProps>) {
  const { t } = useTranslation();
  const { values: tags, loading, error } = useTags(true);

  const findTags = (ids: string[]) => {
    return ids
      .map((id: string) => {
        return tags.find((tag: Tag) => tag.id === id);
      })
      .filter((tag: Tag | undefined): tag is Tag => tag !== undefined);
  };
  const handleTagsChanged = (event: SelectChangeEvent<string[]>) => {
    const ids: string[] = Array.isArray(event.target.value) ? event.target.value : [event.target.value];
    onChange(ComponentType.SELECT, event.target.name, findTags(ids));
  };

  const stripEmpty = (array: Tag[]): string[] => {
    return array.filter((value: Tag, _i: number) => value.name !== '').map((tag: Tag) => tag.id);
  };

  const findTag = (value: string) => {
    return tags.find((tag: Tag) => tag.id === value);
  };

  return (
    <FormControl sx={sx} fullWidth disabled={disabled || loading || error}>
      <InputLabel>{label}</InputLabel>
      {loading && <Spinner />}
      <Select<string[]>
        multiple
        name={name ?? 'tags'}
        value={stripEmpty(selectedTags)}
        onChange={handleTagsChanged}
        input={<OutlinedInput label={label} />}
        inputRef={inputRef}
        autoFocus={autoFocus}
        error={error}
        renderValue={(selected: string[]) => (
          <Box>
            {selected.map((value: string) => (
              <Chip size="small" key={value} label={findTag(value)?.name} sx={{ m: -0.5 }} />
            ))}
          </Box>
        )}
      >
        {tags
          ? tags.map((tag: Tag) => (
              <MenuItem key={tag.id} value={tag.id}>
                {tag.name}
              </MenuItem>
            ))
          : []}
      </Select>
      {error && <ErrorText text={t('tag_control.error.cannot_load')} />}
    </FormControl>
  );
}

export default TagControl;
