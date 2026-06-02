/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import React, { Component } from 'react';
import { connect } from 'react-redux';

import Pane from '../components/pane';
import Tabs from '../components/tabs';
import SidePane from '../components/sidepane';

import ViewLibraryTree from './tree';
import ViewLibraryInspector from './viewinspector';

class ViewLibraryPane extends Component {
	render() {
		if ( !this.props.currentEditorName ) {
			return <Pane isEmpty="true">
				<p>Nothing to show. Attach another editor instance to start inspecting.</p>
			</Pane>;
		}

		return <Pane splitVertically="true">
			<ViewLibraryTree />
			<SidePane>
				<Tabs activeTab="Inspect">
					<ViewLibraryInspector label="Inspect" />
				</Tabs>
			</SidePane>
		</Pane>;
	}
}

const mapStateToProps = ( { currentEditorName } ) => {
	return { currentEditorName };
};

export default connect( mapStateToProps, {} )( ViewLibraryPane );
