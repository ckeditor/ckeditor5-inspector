#!/usr/bin/env node

/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import { validateLicenseFiles } from '@ckeditor/ckeditor5-dev-license-checker';
import { parseArgs } from 'node:util';
import upath from 'upath';

const { fix, verbose } = parseArgs( {
	options: {
		'fix': { type: 'boolean', default: false },
		'verbose': { type: 'boolean', default: false }
	}
} ).values;

validateLicenseFiles( {
	fix,
	verbose,
	isPublic: true,
	shouldProcessRoot: true,
	projectName: 'CKEditor&nbsp;5 Inspector',
	rootDir: upath.resolve( import.meta.dirname, '..', '..' )
} ).then( exitCode => process.exit( exitCode ) );
