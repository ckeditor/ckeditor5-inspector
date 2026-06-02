/**
 * @license Copyright (c) 2003-2026, CKSource Holding sp. z o.o. All rights reserved.
 * For licensing, see LICENSE.md or https://ckeditor.com/legal/ckeditor-licensing-options
 */

import React, { Component } from 'react';
import { connect } from 'react-redux';
import { setViewLibraryCurrentNode, setViewLibraryFilter } from './data/actions';

import Tree from '../components/tree/tree';
import NavBox from '../components/navbox';

import './viewlibrary.css';

class ViewLibraryTree extends Component {
	constructor( props ) {
		super( props );

		this.handleTreeClick = this.handleTreeClick.bind( this );
		this.handleFilterChange = this.handleFilterChange.bind( this );
	}

	handleTreeClick( evt, currentNodeName ) {
		evt.persist();
		evt.stopPropagation();

		this.props.setViewLibraryCurrentNode( currentNodeName );
	}

	handleFilterChange( evt ) {
		this.props.setViewLibraryFilter( evt.target.value );
	}

	render() {
		return <NavBox>
			<div className="ck-inspector-view-library__config" key="filter-cfg">
				<input
					type="search"
					className="ck-inspector-view-library-filter"
					placeholder="Filter by class name, label or CSS class…"
					aria-label="Filter views by class name, label or CSS class"
					value={this.props.filter || ''}
					onChange={this.handleFilterChange}
				/>
			</div>
			<Tree
				definition={this.props.treeDefinition}
				onClick={this.handleTreeClick}
				activeNode={this.props.currentNodeName}
			/>
		</NavBox>;
	}
}

const mapStateToProps = ( { viewLibrary: { treeDefinition, currentNodeName, filter } } ) => {
	return { treeDefinition, currentNodeName, filter };
};

const mapDispatchToProps = { setViewLibraryCurrentNode, setViewLibraryFilter };

export default connect( mapStateToProps, mapDispatchToProps )( ViewLibraryTree );
