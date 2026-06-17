/////////////////////////////////////////////////////////////////////////////////
// * Georgia-ReBORN: A Clean - Full Dynamic Color Reborn - Foobar2000 Player * //
// * Description:    Georgia-ReBORN Context Menus                            * //
// * Author:         TT                                                      * //
// * Website:        https://github.com/TT-ReBORN/Georgia-ReBORN             * //
// * Version:        3.0-x64-DEV                                             * //
// * Dev. started:   22-12-2017                                              * //
// * Last change:    17-05-2026                                              * //
/////////////////////////////////////////////////////////////////////////////////


'use strict';


///////////////////////
// * CONTEXT MENUS * //
///////////////////////
/**
 * A class that holds the collection of all available context menus in the theme.
 */
class ContextMenus {
	/**
	 * Creates the `ContextMenus` instance.
	 */
	constructor() {
		/** @public @type {ActiveXObject} The Audio Wizard ActiveX object. */
		this.audioWizard = Component.AudioWizard ? new ActiveXObject('AudioWizard') : null;
	}

	// * PUBLIC METHODS * //
	// #region PUBLIC METHODS
	/**
	 * Contains some basic and SMP related options.
	 * Displayed when shift right clicking in playlist panel or playlist manager.
	 * @param {ContextMenu} cm - The context menu object.
	 */
	contextMenuDefault(cm) {
		if (!cm) {
			return;
		}

		if (!cm.empty()) {
			cm.separator();
		}

		cm.appendItem(ContextMenu.i18nKey('Console'), () => {
			fb.ShowConsole();
		});

		cm.appendItem(ContextMenu.i18nKey('Restart'), () => {
			fb.RunMainMenuCommand('File/Restart');
		});

		cm.appendItem(ContextMenu.i18nKey('Preferences...'), () => {
			fb.RunMainMenuCommand('File/Preferences');
		});

		cm.separator();

		cm.appendItem(ContextMenu.i18nKey('Configure panel...'), () => {
			window.ShowConfigure();
		});

		cm.appendItem(ContextMenu.i18nKey('Panel properties...'), () => {
			window.ShowProperties();
		});
	}

	/**
	 * Contains top bar related options from top menu "Options" for quick access.
	 * Displayed when right clicking on the top bar.
	 * @param {ContextMenu} cm - The context menu object.
	 */
	contextMenuTopBar(cm) {
		const updateButtons = () => {
			grm.button.createButtons(grm.ui.ww, grm.ui.wh);
			grm.debug.repaintWindow();
		};

		const topMenuDisplayMenu = new ContextMenu(ContextMenu.i18nKey('Display'));

		// * DISPLAY - SHOW TOP MENU BUTTONS - DEFAULT * //
		const topMenuDisplayMenuDefault = new ContextMenu(ContextMenu.i18nKey('Default'));
		topMenuDisplayMenuDefault.appendItem(ContextMenu.i18nKey('Details'), () => {
			grSet.showPanelDetails_default = !grSet.showPanelDetails_default;
			updateButtons();
		}, { is_checked: grSet.showPanelDetails_default });
		topMenuDisplayMenuDefault.appendItem(ContextMenu.i18nKey('Library'), () => {
			grSet.showPanelLibrary_default = !grSet.showPanelLibrary_default;
			updateButtons();
		}, { is_checked: grSet.showPanelLibrary_default });
		topMenuDisplayMenuDefault.appendItem(ContextMenu.i18nKey('Biography'), () => {
			grSet.showPanelBiography_default = !grSet.showPanelBiography_default;
			updateButtons();
		}, { is_checked: grSet.showPanelBiography_default });
		topMenuDisplayMenuDefault.appendItem(ContextMenu.i18nKey('Lyrics'), () => {
			grSet.showPanelLyrics_default = !grSet.showPanelLyrics_default;
			updateButtons();
		}, { is_checked: grSet.showPanelLyrics_default });
		topMenuDisplayMenuDefault.appendItem(ContextMenu.i18nKey('Rating'), () => {
			grSet.showPanelRating_default = !grSet.showPanelRating_default;
			updateButtons();
		}, { is_checked: grSet.showPanelRating_default });
		topMenuDisplayMenu.append(topMenuDisplayMenuDefault);

		// * DISPLAY - SHOW TOP MENU BUTTONS - ARTWORK * //
		const topMenuDisplayMenuArtwork = new ContextMenu(ContextMenu.i18nKey('Artwork'));
		topMenuDisplayMenuArtwork.appendItem(ContextMenu.i18nKey('Details'), () => {
			grSet.showPanelDetails_artwork = !grSet.showPanelDetails_artwork;
			updateButtons();
		}, { is_checked: grSet.showPanelDetails_artwork });
		topMenuDisplayMenuArtwork.appendItem(ContextMenu.i18nKey('Library'), () => {
			grSet.showPanelLibrary_artwork = !grSet.showPanelLibrary_artwork;
			updateButtons();
		}, { is_checked: grSet.showPanelLibrary_artwork });
		topMenuDisplayMenuArtwork.appendItem(ContextMenu.i18nKey('Biography'), () => {
			grSet.showPanelBiography_artwork = !grSet.showPanelBiography_artwork;
			updateButtons();
		}, { is_checked: grSet.showPanelBiography_artwork });
		topMenuDisplayMenuArtwork.appendItem(ContextMenu.i18nKey('Lyrics'), () => {
			grSet.showPanelLyrics_artwork = !grSet.showPanelLyrics_artwork;
			updateButtons();
		}, { is_checked: grSet.showPanelLyrics_artwork });
		topMenuDisplayMenuArtwork.appendItem(ContextMenu.i18nKey('Rating'), () => {
			grSet.showPanelRating_artwork = !grSet.showPanelRating_artwork;
			updateButtons();
		}, { is_checked: grSet.showPanelRating_artwork });
		topMenuDisplayMenu.append(topMenuDisplayMenuArtwork);
		topMenuDisplayMenu.separator();

		// * DISPLAY - ALIGN TOP MENU BUTTONS * //
		const topMenuDisplayAlign = [['Align left', 'left'], ['Align center', 'center']];
		for (const align of topMenuDisplayAlign) {
			topMenuDisplayMenu.appendItem(ContextMenu.i18nKey(align[0]), ((align) => {
				grSet.topMenuAlignment = align;
				updateButtons();
			}).bind(null, align[1]), { is_radio_checked: align[1] === grSet.topMenuAlignment });
		}
		topMenuDisplayMenu.separator();
		topMenuDisplayMenu.appendItem(ContextMenu.i18nKey('Compact top menu'), () => {
			grSet.topMenuCompact = !grSet.topMenuCompact;
			if (!grSet.topMenuCompact) {
				grm.button.topMenu(false);
			}
		}, { is_checked: grSet.topMenuCompact });
		topMenuDisplayMenu.appendItem(ContextMenu.i18nKey('Compact top menu (symbol only)'), () => {
			grSet.topMenuCompactSymbolOnly = !grSet.topMenuCompactSymbolOnly;
			updateButtons();
		}, { is_checked: grSet.topMenuCompactSymbolOnly, is_grayed_out: !grSet.topMenuCompact });

		cm.append(topMenuDisplayMenu);

		// * STYLE - TOP MENU BUTTONS * //
		const topMenuStyleMenu = new ContextMenu(ContextMenu.i18nKey('Style'));
		const topMenuButtonStyle = [
			['Default', 'default'],
			['Filled', 'filled'],
			['Bevel', 'bevel'],
			['Inner', 'inner'],
			['Emboss', 'emboss'],
			['Minimal', 'minimal']
		];
		for (const style of topMenuButtonStyle) {
			topMenuStyleMenu.appendItem(ContextMenu.i18nKey(style[0]), ((style) => {
				grSet.styleTopMenuButtons = style;
				if (!grSet.themeSandbox) grSet.savedStyleTopMenuButtons = grSet.styleTopMenuButtons = style; else grSet.styleTopMenuButtons = style;
				grm.ui.updateStyle();
			}).bind(null, style[1]), { is_radio_checked: style[1] === grSet.styleTopMenuButtons });
		}
		cm.append(topMenuStyleMenu);
	}

	/**
	 * Contains some options not find in top menu "Options" and append panel related top menu "Options" for quick access.
	 * Displayed when right clicking on the big album art on the left side.
	 * @param {ContextMenu} cm - The context menu object.
	 */
	contextMenuAlbumCover(cm) {
		if (!grSet.showTransportControls_default) {
			cm.appendItem(ContextMenu.i18nKey('Stop'), () => {
				fb.Stop();
			});
			cm.appendItem(ContextMenu.i18nKey('Previous'), () => {
				fb.Prev();
			});
			cm.appendItem(ContextMenu.i18nKey(fb.IsPlaying ? 'Pause' : 'Play'), () => {
				fb.PlayOrPause();
			});
			cm.appendItem(ContextMenu.i18nKey('Next'), () => {
				fb.Next();
			});
			cm.separator();

			const playbackOrderMenu = new ContextMenu(ContextMenu.i18nKey('Playback order'));
			const playbackOrderModes = ['default', 'repeatPlaylist', 'repeatTrack', 'shuffle'];
			for (const playbackOrder of playbackOrderModes) {
				playbackOrderMenu.appendItem(ContextMenu.i18nKey(playbackOrder), () => {
					switch (playbackOrder) {
						case 'default':
							grSet.playbackOrder = 'default';
							plman.PlaybackOrder = PlaybackOrder.Default;
							break;
						case 'repeatPlaylist':
							grSet.playbackOrder = 'repeatPlaylist';
							plman.PlaybackOrder = PlaybackOrder.RepeatPlaylist;
							break;
						case 'repeatTrack':
							grSet.playbackOrder = 'repeatTrack';
							plman.PlaybackOrder = PlaybackOrder.RepeatTrack;
							break;
						case 'shuffle':
							grSet.playbackOrder = 'shuffle';
							plman.PlaybackOrder = PlaybackOrder.ShuffleTracks;
							break;
					}
				}, { is_radio_checked: playbackOrder === grSet.playbackOrder });
			}
			cm.append(playbackOrderMenu);
			cm.separator();
		}

		// * Top menu options - Playlist, Details, Library, Lyrics - context menu
		const showPlaylist = grSet.layout === 'artwork' ? grm.ui.displayPlaylistArtwork && !grm.ui.displayLyrics : grm.ui.displayPlaylist && !grm.ui.displayLyrics;
		const showDetails = grm.ui.displayDetails;
		const showArtworkLayoutAlbumArt = grSet.layout === 'artwork' && !grm.ui.displayPlaylist && !grm.ui.displayPlaylistArtwork && !grm.ui.displayLibrary && !grm.ui.displayBiography && !grm.ui.displayLyrics;

		if (!showArtworkLayoutAlbumArt) {
			cm.appendItem(ContextMenu.i18nKey(showPlaylist ? 'Playlist options menu' : showDetails ? 'Details options menu' : grm.ui.displayLibrary ? 'Library options menu' : 'Lyrics options menu'), () => {
				if (showPlaylist) {
					grm.topMenu.topMenuOptions(grm.ui.displayBiography ? grm.ui.state.mouse_x * 2 : grm.ui.state.mouse_x, grm.ui.state.mouse_y, true, 'playlist');
				}
				else if (showDetails) {
					grm.topMenu.topMenuOptions(grm.ui.state.mouse_x, grm.ui.state.mouse_y, true, 'details');
				}
				else if (grm.ui.displayLibrary) {
					grm.topMenu.topMenuOptions(grm.ui.state.mouse_x, grm.ui.state.mouse_y, true, 'library');
				}
				else if (grm.ui.displayLyrics) {
					grm.topMenu.topMenuOptions(grm.ui.state.mouse_x, grm.ui.state.mouse_y, true, 'lyrics');
				}
			});
			cm.separator();
		}

		if (grSet.theme === 'random') {
			cm.appendItem(ContextMenu.i18nKey('Generate new color'), () => {
				grm.ui.getRandomThemeColorContextMenu = true;
				grm.ui.initTheme();
				setTimeout(() => { grm.ui.getRandomThemeColorContextMenu = false }, 200);
			});
			cm.separator();
		}

		if (grSet.layout === 'default' && grSet.theme.startsWith('custom')) {
			cm.appendItem(ContextMenu.i18nKey(!grm.ui.displayCustomThemeMenu ? 'Edit custom theme' : 'Close custom theme menu'), () => {
				grm.ui.initCustomThemeMenuState();
			});
			cm.separator();
		}

		if (showDetails) {
			cm.appendItem(ContextMenu.i18nKey(!grm.ui.displayMetadataGridMenu ? 'Edit metadata grid' : 'Close metadata grid menu'), () => {
				grm.details.initGridMenuState();
			});
			cm.separator();
		}

		if (grSet.layout === 'default') {
			if (grm.ui.displayPlaylist && !grm.ui.displayBiography && !grm.ui.displayLyrics) {
				cm.appendItem(ContextMenu.i18nKey(grm.ui.displayPlaylist && grSet.playlistLayout === 'normal' ? 'Change layout to full' : 'Change layout to normal'), () => {
					grSet.playlistLayout = grSet.playlistLayout === 'normal' ? 'full' : 'normal';
					grm.ui.initPlaylistLayoutState();
				});
				cm.separator();
			}
			else if (grm.ui.displayLibrary) {
				cm.appendItem(ContextMenu.i18nKey(grm.ui.displayLibrary && grSet.libraryLayout === 'normal' ? 'Change layout to full' : 'Change layout to normal'), () => {
					grSet.libraryLayout = grSet.libraryLayout === 'normal' ? 'full' : 'normal';
					grm.ui.initLibraryLayoutState();
				});
				if (grSet.libraryLayout === 'normal') {
					cm.appendItem(ContextMenu.i18nKey(grm.ui.displayLibrary && grSet.libraryLayout === 'normal' ? 'Change layout to split' : 'Change layout to normal'), () => {
						grSet.libraryLayout = grSet.libraryLayout === 'normal' ? 'split' : 'normal';
						grm.ui.initLibraryLayoutState();
					});
				}
				cm.separator();
			}
			else if (grm.ui.displayLyrics) {
				cm.appendItem(ContextMenu.i18nKey(grm.ui.displayLyrics && grSet.lyricsLayout === 'normal' ? 'Change layout to full' : 'Change layout to normal'), () => {
					grSet.savedLyricsLayout = grSet.lyricsLayout = grSet.lyricsLayout === 'normal' ? 'full' : 'normal';
					grm.ui.initLyricsLayoutState();
				});
				cm.separator();
			}
		}

		cm.appendItem(ContextMenu.i18nKey('Browse mode'), () => {
			grSet.panelBrowseMode = !grSet.panelBrowseMode;
			grm.ui.initBrowserModeState();
		}, { is_checked: grSet.panelBrowseMode });
		cm.separator();

		cm.appendItem(ContextMenu.i18nKey(grSet.layout !== 'artwork' && (grm.ui.displayPlaylist || grm.ui.displayLyrics && grSet.lyricsLayout === 'full') ? 'Details' : 'Playlist'), () => {
			if (grSet.layout !== 'artwork') {
				grm.button.btn.details.onClick();
			}
			else if (grSet.layout === 'artwork') {
				grm.button.btn.playlist.onClick();
			}
		});
		cm.separator();

		cm.appendItem(ContextMenu.i18nKey(grm.ui.displayLyrics ? 'Hide lyrics' : 'Display lyrics'), () => {
			grm.ui.initLyricsDisplayState('contextMenu');
		});

		if (grm.ui.albumArtList.length > 1) {
			if (grm.ui.albumArtIndex !== grm.ui.albumArtList.length - 1) {
				cm.appendItem(ContextMenu.i18nKey(fb.IsPlaying ? 'Display next artwork' : ''), () => {
					grm.ui.displayAlbumArtImage('next', false);
				});
			}
			if (grm.ui.albumArtIndex !== 0) {
				cm.appendItem(ContextMenu.i18nKey(fb.IsPlaying ? 'Display previous artwork' : ''), () => {
					grm.ui.displayAlbumArtImage('prev', false);
				});
			}
		}

		cm.separator();

		const query = $('$if3(%album artist%, %artist%, %composer%)', fb.GetNowPlaying()).replace(Regex.SpaceSingle, '%20');
		cm.appendItem(ContextMenu.i18nKey('Get disc art'), () => {
			RunCmd(`https://fanart.tv/?s=${query}&sect=2`);
		});

		const discArtMenu = new ContextMenu(ContextMenu.i18nKey('Disc art placeholder'));
		const setDiscArtStub = (discArt) => {
			grSet.discArtStub = discArt;
			grSet.noDiscArtStub = false;
			grm.ui.newTrackFetchingArtwork = true;
			grm.details.discArtCover = grm.details.disposeDiscArt(grm.details.discArtCover);
			grm.ui.fetchNewArtwork(fb.GetNowPlaying());
			grm.debug.repaintWindow();
		};
		discArtMenu.appendItem(ContextMenu.i18nKey('Show placeholder if no disc art found'), () => {
			grSet.showDiscArtStub = !grSet.showDiscArtStub;
			grSet.noDiscArtStub = false;
			grm.ui.fetchNewArtwork(fb.GetNowPlaying());
			window.Repaint();
		}, { is_checked: grSet.showDiscArtStub });
		discArtMenu.separator();
		discArtMenu.appendItem(ContextMenu.i18nKey('No placeholder'), () => {
			grSet.noDiscArtStub = !grSet.noDiscArtStub;
			grSet.showDiscArtStub = false;
			grm.details.discArt = grm.details.disposeDiscArt(grm.details.discArt);
			grm.details.discArtCover = grm.details.disposeDiscArt(grm.details.discArtCover);
			grm.details.discArtArray = [];
			if (!grSet.noDiscArtStub) grm.ui.fetchNewArtwork(fb.GetNowPlaying());
			window.Repaint();
		}, { is_checked: grSet.noDiscArtStub });
		discArtMenu.separator();

		const discArtCommonMenu = new ContextMenu(ContextMenu.i18nKey('Common'));
		const displayCommonCdArtMenu = [
			['Common - CD - Album cover', 'cdAlbumCover'],
			['Common - CD - White', 'cdWhite'],
			['Common - CD - Black', 'cdBlack'],
			['Common - CD - Blank', 'cdBlank'],
			['Common - CD - Transparent', 'cdTrans']
		];
		for (const cdArt of displayCommonCdArtMenu) {
			discArtCommonMenu.appendItem(ContextMenu.i18nKey(cdArt[0]), ((cdArt) => {
				setDiscArtStub(cdArt);
			}).bind(null, cdArt[1]), { is_radio_checked: cdArt[1] === grSet.discArtStub });
		}
		const displayCommonVinylArtMenu = [
			['Common - Vinyl - Album cover', 'vinylAlbumCover'],
			['Common - Vinyl - White', 'vinylWhite'],
			['Common - Vinyl - Void', 'vinylVoid'],
			['Common - Vinyl - Cold fusion', 'vinylColdFusion'],
			['Common - Vinyl - Ring of fire', 'vinylRingOfFire'],
			['Common - Vinyl - Maple', 'vinylMaple'],
			['Common - Vinyl - Black', 'vinylBlack'],
			['Common - Vinyl - Black hole', 'vinylBlackHole'],
			['Common - Vinyl - Ebony', 'vinylEbony'],
			['Common - Vinyl - Transparent', 'vinylTrans']
		];
		for (const vinylArt of displayCommonVinylArtMenu) {
			discArtCommonMenu.appendItem(ContextMenu.i18nKey(vinylArt[0]), ((vinylArt) => {
				setDiscArtStub(vinylArt);
			}).bind(null, vinylArt[1]), { is_radio_checked: vinylArt[1] === grSet.discArtStub });
		}
		discArtMenu.append(discArtCommonMenu);

		const discArtThemeMenu = new ContextMenu(ContextMenu.i18nKey('Theme'));
		const displayThemeCdArtMenu = [
			['Theme - CD - Blue', 'themeCdBlue'],
			['Theme - CD - Dark blue', 'themeCdDarkBlue'],
			['Theme - CD - Red', 'themeCdRed'],
			['Theme - CD - Cream', 'themeCdCream'],
			['Theme - CD - Neon blue', 'themeCdNblue'],
			['Theme - CD - Neon green', 'themeCdNgreen'],
			['Theme - CD - Neon red', 'themeCdNred'],
			['Theme - CD - Neon gold', 'themeCdNgold']
		];
		for (const cdArt of displayThemeCdArtMenu) {
			discArtThemeMenu.appendItem(ContextMenu.i18nKey(cdArt[0]), ((cdArt) => {
				setDiscArtStub(cdArt);
			}).bind(null, cdArt[1]), { is_radio_checked: cdArt[1] === grSet.discArtStub });
		}
		const displayThemeVinylArtMenu = [
			['Theme - Vinyl - Blue', 'themeVinylBlue'],
			['Theme - Vinyl - Dark blue', 'themeVinylDarkBlue'],
			['Theme - Vinyl - Red', 'themeVinylRed'],
			['Theme - Vinyl - Cream', 'themeVinylCream'],
			['Theme - Vinyl - Neon blue', 'themeVinylNblue'],
			['Theme - Vinyl - Neon green', 'themeVinylNgreen'],
			['Theme - Vinyl - Neon red', 'themeVinylNred'],
			['Theme - Vinyl - Neon gold', 'themeVinylNgold']
		];
		for (const vinylArt of displayThemeVinylArtMenu) {
			discArtThemeMenu.appendItem(ContextMenu.i18nKey(vinylArt[0]), ((vinylArt) => {
				setDiscArtStub(vinylArt);
			}).bind(null, vinylArt[1]), { is_radio_checked: vinylArt[1] === grSet.discArtStub });
		}
		discArtMenu.append(discArtThemeMenu);

		// * DISC ART CUSTOM PLACEHOLDERS * //
		const discArtCustomMenu = new ContextMenu(ContextMenu.i18nKey('Custom'));
		const customDiscArtLabels = [];
		const customDiscArtValues = [];
		for (const key in grCfg.customDiscArtStub) {
			if (Object.prototype.hasOwnProperty.call(grCfg.customDiscArtStub, key) && key.includes('Name')) {
				const num = key.match(Regex.NumTrailing)[0]; // Extract the number from the key (e.g., "01" from "cdName01")
				const cdStubKey = `cdStub${num}`;
				const vinylStubKey = `vinylStub${num}`;
				if (key.startsWith('cdName') && grCfg.customDiscArtStub[cdStubKey]) {
					customDiscArtLabels.push(grCfg.customDiscArtStub[key]);
					customDiscArtValues.push(grCfg.customDiscArtStub[cdStubKey].replace('.png', ''));
				}
				else if (key.startsWith('vinylName') && grCfg.customDiscArtStub[vinylStubKey]) {
					customDiscArtLabels.push(grCfg.customDiscArtStub[key]);
					customDiscArtValues.push(grCfg.customDiscArtStub[vinylStubKey].replace('.png', ''));
				}
			}
		}
		for (const [index, customDiscArtLabel] of customDiscArtLabels.entries()) {
			discArtCustomMenu.appendItem(ContextMenu.rawLabel(customDiscArtLabel), ((discArt) => {
				grSet.discArtStub = discArt;
				grSet.noDiscArtStub = false;
				grPath.discArtCustomStub = `${fb.ProfilePath}georgia-reborn\\images\\custom\\discart\\${grSet.discArtStub}.png`;
				grm.details.discArtCover = grm.details.disposeDiscArt(grm.details.discArtCover);
				grm.ui.fetchNewArtwork(fb.GetNowPlaying());
				window.Repaint();
				if (!IsFile(grPath.discArtCustomStub)) {
					grm.msg.showPopupNotice('contextMenu', 'discArtCustomStub');
				}
			}).bind(null, customDiscArtValues[index]), { is_radio_checked: customDiscArtValues[index] === grSet.discArtStub });
		}
		discArtMenu.append(discArtCustomMenu);
		cm.append(discArtMenu);
		cm.separator();

		cm.appendItem(ContextMenu.i18nKey('Open containing folder'), () => {
			fb.RunContextCommand('Open Containing Folder');
		});

		cm.appendItem(ContextMenu.i18nKey('Properties'), () => {
			fb.RunContextCommand('Properties');
		});

		cm.separator();

		cm.appendItem(ContextMenu.i18nKey('Reload theme'), () => {
			window.Reload();
		});
	}

	/**
	 * Contains all seekbar ( progress bar, peakmeter bar and waveform bar ) top menu "Options" for quick access.
	 * Displayed when right clicking on the lower bar.
	 * @param {ContextMenu} cm - The context menu object.
	 */
	contextMenuLowerBar(cm) {
		const updateButtons = () => {
			grm.button.createButtons(grm.ui.ww, grm.ui.wh);
			grm.debug.repaintWindow();
		};

		const updateSeekbar = () => {
			grm.ui.setMainMetrics();
			grm.debug.repaintWindow();
		};

		// * TRANSPORT BUTTON SIZE * //
		const transportSizeMenu = new ContextMenu(ContextMenu.i18nKey('Transport button size'));
		const transportSizeMenuDefault = new ContextMenu(ContextMenu.i18nKey('Default'));
		const transportSizeDefault = [['28px', 28], ['30px', 30], ['32px (default)', 32], ['34px', 34], ['36px', 36], ['38px', 38], ['40px', 40], ['42px', 42]];
		for (const size of transportSizeDefault) {
			transportSizeMenuDefault.appendItem(ContextMenu.i18nKey(size[0]), ((size) => {
				grSet.transportButtonSize_default = size;
				if (size === -1) {
					grSet.transportButtonSize_default -= 2;
				} else if (size === 999) {
					grSet.transportButtonSize_default += 2;
				} else {
					grSet.transportButtonSize_default = size;
				}
				grm.ui.createFonts();
				updateButtons();
			}).bind(null, size[1]), { is_radio_checked: size[1] === grSet.transportButtonSize_default });
		}
		transportSizeMenu.append(transportSizeMenuDefault);

		const transportSizeMenuArtwork = new ContextMenu(ContextMenu.i18nKey('Artwork'));
		const transportSizeArtwork = [['28px', 28], ['30px', 30], ['32px (default)', 32], ['34px', 34], ['36px', 36], ['38px', 38], ['40px', 40], ['42px', 42]];
		for (const size of transportSizeArtwork) {
			transportSizeMenuArtwork.appendItem(ContextMenu.i18nKey(size[0]), ((size) => {
				grSet.transportButtonSize_artwork = size;
				if (size === -1) {
					grSet.transportButtonSize_artwork -= 2;
				} else if (size === 999) {
					grSet.transportButtonSize_artwork += 2;
				} else {
					grSet.transportButtonSize_artwork = size;
				}
				grm.ui.createFonts();
				updateButtons();
			}).bind(null, size[1]), { is_radio_checked: size[1] === grSet.transportButtonSize_artwork });
		}
		transportSizeMenu.append(transportSizeMenuArtwork);

		const transportSizeMenuCompact = new ContextMenu(ContextMenu.i18nKey('Compact'));
		const transportSizeCompact = [['28px', 28], ['30px', 30], ['32px (default)', 32], ['34px', 34], ['36px', 36], ['38px', 38], ['40px', 40], ['42px', 42]];
		for (const size of transportSizeCompact) {
			transportSizeMenuCompact.appendItem(ContextMenu.i18nKey(size[0]), ((size) => {
				grSet.transportButtonSize_compact = size;
				if (size === -1) {
					grSet.transportButtonSize_compact -= 2;
				} else if (size === 999) {
					grSet.transportButtonSize_compact += 2;
				} else {
					grSet.transportButtonSize_compact = size;
				}
				grm.ui.createFonts();
				updateButtons();
			}).bind(null, size[1]), { is_radio_checked: size[1] === grSet.transportButtonSize_compact });
		}
		transportSizeMenu.append(transportSizeMenuCompact);
		cm.append(transportSizeMenu);

		// * TRANSPORT BUTTON SPACING * //
		const transportSpacingMenu = new ContextMenu(ContextMenu.i18nKey('Transport button spacing'));
		const transportSpacingMenuDefault = new ContextMenu(ContextMenu.i18nKey('Default'));
		const transportSpacingDefault = [['-2', -1], ['3px', 3], ['5px (default)', 5], ['7px', 7], ['10px', 10], ['15px', 15], ['+2', 999]];
		for (const spacing of transportSpacingDefault) {
			transportSpacingMenuDefault.appendItem(ContextMenu.i18nKey(spacing[0]), ((spacing) => {
				grSet.transportButtonSpacing_default = spacing;
				if (spacing === -1) {
					grSet.transportButtonSpacing_default -= 2;
				} else if (spacing === 999) {
					grSet.transportButtonSpacing_default += 2;
				} else {
					grSet.transportButtonSpacing_default = spacing;
				}
				grm.ui.updateStyle();
			}).bind(null, spacing[1]), { is_radio_checked: spacing[1] === grSet.transportButtonSpacing_default });
		}
		transportSpacingMenu.append(transportSpacingMenuDefault);

		const transportSpacingMenuArtwork = new ContextMenu(ContextMenu.i18nKey('Artwork'));
		const transportSpacingArtwork = [['-2', -1], ['3px', 3], ['5px (default)', 5], ['7px', 7], ['10px', 10], ['15px', 15], ['+2', 999]];
		for (const spacing of transportSpacingArtwork) {
			transportSpacingMenuArtwork.appendItem(ContextMenu.i18nKey(spacing[0]), ((spacing) => {
				grSet.transportButtonSpacing_artwork = spacing;
				if (spacing === -1) {
					grSet.transportButtonSpacing_artwork -= 2;
				} else if (spacing === 999) {
					grSet.transportButtonSpacing_artwork += 2;
				} else {
					grSet.transportButtonSpacing_artwork = spacing;
				}
				grm.ui.updateStyle();
			}).bind(null, spacing[1]), { is_radio_checked: spacing[1] === grSet.transportButtonSpacing_artwork });
		}
		transportSpacingMenu.append(transportSpacingMenuArtwork);

		const transportSpacingMenuCompact = new ContextMenu(ContextMenu.i18nKey('Compact'));
		const transportSpacingCompact = [['-2', -1], ['3px', 3], ['5px (default)', 5], ['7px', 7], ['10px', 10], ['15px', 15], ['+2', 999]];
		for (const spacing of transportSpacingCompact) {
			transportSpacingMenuCompact.appendItem(ContextMenu.i18nKey(spacing[0]), ((spacing) => {
				grSet.transportButtonSpacing_compact = spacing;
				if (spacing === -1) {
					grSet.transportButtonSpacing_compact -= 2;
				} else if (spacing === 999) {
					grSet.transportButtonSpacing_compact += 2;
				} else {
					grSet.transportButtonSpacing_compact = spacing;
				}
				grm.ui.updateStyle();
			}).bind(null, spacing[1]), { is_radio_checked: spacing[1] === grSet.transportButtonSpacing_compact });
		}
		transportSpacingMenu.append(transportSpacingMenuCompact);
		cm.append(transportSpacingMenu);

		cm.separator();
		const transportButtonDisplayMenu = new ContextMenu(ContextMenu.i18nKey('Display'));

		// * SHOW TRANSPORT CONTROLS * //
		const transportControlsMenu = new ContextMenu(ContextMenu.i18nKey('Show transport controls'));
		transportControlsMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showTransportControls_default = !grSet.showTransportControls_default;
			updateButtons();
		}, { is_checked: grSet.showTransportControls_default });
		transportControlsMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showTransportControls_artwork = !grSet.showTransportControls_artwork;
			updateButtons();
		}, { is_checked: grSet.showTransportControls_artwork });
		transportControlsMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showTransportControls_compact = !grSet.showTransportControls_compact;
			updateButtons();
		}, { is_checked: grSet.showTransportControls_compact });
		transportButtonDisplayMenu.append(transportControlsMenu);

		// * SHOW PLAYBACK ORDER BUTTON * //
		const playbackOrderBtnMenu = new ContextMenu(ContextMenu.i18nKey('Show playback order button'));
		playbackOrderBtnMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showPlaybackOrderBtn_default = !grSet.showPlaybackOrderBtn_default;
			updateButtons();
		}, { is_checked: grSet.showPlaybackOrderBtn_default });
		playbackOrderBtnMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showPlaybackOrderBtn_artwork = !grSet.showPlaybackOrderBtn_artwork;
			updateButtons();
		}, { is_checked: grSet.showPlaybackOrderBtn_artwork });
		playbackOrderBtnMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showPlaybackOrderBtn_compact = !grSet.showPlaybackOrderBtn_compact;
			updateButtons();
		}, { is_checked: grSet.showPlaybackOrderBtn_compact });
		transportButtonDisplayMenu.append(playbackOrderBtnMenu);

		// * SHOW RELOAD BUTTON * //
		const reloadBtnMenu = new ContextMenu(ContextMenu.i18nKey('Show reload button'));
		reloadBtnMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showReloadBtn_default = !grSet.showReloadBtn_default;
			updateButtons();
		}, { is_checked: grSet.showReloadBtn_default });
		reloadBtnMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showReloadBtn_artwork = !grSet.showReloadBtn_artwork;
			updateButtons();
		}, { is_checked: grSet.showReloadBtn_artwork });
		reloadBtnMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showReloadBtn_compact = !grSet.showReloadBtn_compact;
			updateButtons();
		}, { is_checked: grSet.showReloadBtn_compact });
		transportButtonDisplayMenu.append(reloadBtnMenu);

		// * SHOW ADD TRACKS BUTTON * //
		const addTrackBtnMenu = new ContextMenu(ContextMenu.i18nKey('Show add tracks button'));
		addTrackBtnMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showAddTracksBtn_default = !grSet.showAddTracksBtn_default;
			updateButtons();
		}, { is_checked: grSet.showAddTracksBtn_default });
		addTrackBtnMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showAddTracksBtn_artwork = !grSet.showAddTracksBtn_artwork;
			updateButtons();
		}, { is_checked: grSet.showAddTracksBtn_artwork });
		addTrackBtnMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showAddTracksBtn_compact = !grSet.showAddTracksBtn_compact;
			updateButtons();
		}, { is_checked: grSet.showAddTracksBtn_compact });
		transportButtonDisplayMenu.append(addTrackBtnMenu);

		// * SHOW VOLUME BUTTON * //
		const volumeBtnMenu = new ContextMenu(ContextMenu.i18nKey('Show volume button'));
		volumeBtnMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showVolumeBtn_default = !grSet.showVolumeBtn_default;
			updateButtons();
		}, { is_checked: grSet.showVolumeBtn_default });
		volumeBtnMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showVolumeBtn_artwork = !grSet.showVolumeBtn_artwork;
			updateButtons();
		}, { is_checked: grSet.showVolumeBtn_artwork });
		volumeBtnMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showVolumeBtn_compact = !grSet.showVolumeBtn_compact;
			updateButtons();
		}, { is_checked: grSet.showVolumeBtn_compact });
		volumeBtnMenu.separator();
		volumeBtnMenu.appendItem(ContextMenu.i18nKey('Auto-hide bar'), () => {
			grSet.autoHideVolumeBar = !grSet.autoHideVolumeBar;
			grm.volBtn.toggleVolumeBar();
			updateButtons();
		}, { is_checked: grSet.autoHideVolumeBar });
		transportButtonDisplayMenu.append(volumeBtnMenu);
		transportButtonDisplayMenu.separator();

		// * SHOW PLAYBACK TIME IN LOWER BAR * //
		const playbackTimeMenu = new ContextMenu(ContextMenu.i18nKey('Show playback time'));
		playbackTimeMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showPlaybackTime_default = !grSet.showPlaybackTime_default;
			updateButtons();
		}, { is_checked: grSet.showPlaybackTime_default });
		playbackTimeMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showPlaybackTime_artwork = !grSet.showPlaybackTime_artwork;
			updateButtons();
		}, { is_checked: grSet.showPlaybackTime_artwork });
		playbackTimeMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showPlaybackTime_compact = !grSet.showPlaybackTime_compact;
			updateButtons();
		}, { is_checked: grSet.showPlaybackTime_compact });
		transportButtonDisplayMenu.append(playbackTimeMenu);

		// * SHOW ARTIST IN LOWER BAR * //
		const showArtistMenu = new ContextMenu(ContextMenu.i18nKey('Show artist'));
		showArtistMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showLowerBarArtist_default = !grSet.showLowerBarArtist_default;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarArtist_default });
		showArtistMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showLowerBarArtist_artwork = !grSet.showLowerBarArtist_artwork;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarArtist_artwork });
		showArtistMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showLowerBarArtist_compact = !grSet.showLowerBarArtist_compact;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarArtist_compact });
		transportButtonDisplayMenu.append(showArtistMenu);

		// * SHOW TRACK NUMBER IN LOWER BAR * //
		const showTrackNumberMenu = new ContextMenu(ContextMenu.i18nKey('Show track number'));
		showTrackNumberMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showLowerBarTrackNum_default = !grSet.showLowerBarTrackNum_default;
			on_metadb_changed();
			window.Repaint();
		}, { is_checked: grSet.showLowerBarTrackNum_default });
		showTrackNumberMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showLowerBarTrackNum_artwork = !grSet.showLowerBarTrackNum_artwork;
			on_metadb_changed();
			window.Repaint();
		}, { is_checked: grSet.showLowerBarTrackNum_artwork });
		showTrackNumberMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showLowerBarTrackNum_compact = !grSet.showLowerBarTrackNum_compact;
			on_metadb_changed();
			window.Repaint();
		}, { is_checked: grSet.showLowerBarTrackNum_compact });
		transportButtonDisplayMenu.append(showTrackNumberMenu);

		// * SHOW TRACK TITLE IN LOWER BAR * //
		const showTitleMenu = new ContextMenu(ContextMenu.i18nKey('Show track title'));
		showTitleMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showLowerBarTitle_default = !grSet.showLowerBarTitle_default;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarTitle_default });
		showTitleMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showLowerBarTitle_artwork = !grSet.showLowerBarTitle_artwork;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarTitle_artwork });
		showTitleMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showLowerBarTitle_compact = !grSet.showLowerBarTitle_compact;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarTitle_compact });
		transportButtonDisplayMenu.append(showTitleMenu);

		// * SHOW COMPOSER IN LOWER BAR * //
		const showComposerMenu = new ContextMenu(ContextMenu.i18nKey('Show composer'));
		showComposerMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showLowerBarComposer_default = !grSet.showLowerBarComposer_default;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarComposer_default });
		showComposerMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showLowerBarComposer_artwork = !grSet.showLowerBarComposer_artwork;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarComposer_artwork });
		showComposerMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showLowerBarComposer_compact = !grSet.showLowerBarComposer_compact;
			window.Repaint();
		}, { is_checked: grSet.showLowerBarComposer_compact });
		transportButtonDisplayMenu.append(showComposerMenu);

		// * SHOW ARTIST COUNTRY FLAGS IN LOWER BAR * //
		const showArtistFlagsMenu = new ContextMenu(ContextMenu.i18nKey('Show artist country flags'));
		showArtistFlagsMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showLowerBarArtistFlags_default = !grSet.showLowerBarArtistFlags_default;
			grm.ui.loadCountryFlags();
			window.Repaint();
		}, { is_checked: grSet.showLowerBarArtistFlags_default });
		showArtistFlagsMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showLowerBarArtistFlags_artwork = !grSet.showLowerBarArtistFlags_artwork;
			grm.ui.loadCountryFlags();
			window.Repaint();
		}, { is_checked: grSet.showLowerBarArtistFlags_artwork });
		showArtistFlagsMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showLowerBarArtistFlags_compact = !grSet.showLowerBarArtistFlags_compact;
			grm.ui.loadCountryFlags();
			window.Repaint();
		}, { is_checked: grSet.showLowerBarArtistFlags_compact });
		transportButtonDisplayMenu.append(showArtistFlagsMenu);

		// * SHOW SOFTWARE VERSION IN LOWER BAR * //
		const showSoftwareVersionMenu = new ContextMenu(ContextMenu.i18nKey('Show software version'));
		showSoftwareVersionMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showLowerBarVersion_default = !grSet.showLowerBarVersion_default;
			grm.ui.clearLowerBarVersion();
		}, { is_checked: grSet.showLowerBarVersion_default });
		showSoftwareVersionMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showLowerBarVersion_artwork = !grSet.showLowerBarVersion_artwork;
			grm.ui.clearLowerBarVersion();
		}, { is_checked: grSet.showLowerBarVersion_artwork });
		showSoftwareVersionMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showLowerBarVersion_compact = !grSet.showLowerBarVersion_compact;
			grm.ui.clearLowerBarVersion();
		}, { is_checked: grSet.showLowerBarVersion_compact });
		transportButtonDisplayMenu.append(showSoftwareVersionMenu);
		transportButtonDisplayMenu.separator();

		// * SHOW PROGRESS BAR * //
		const progressBarMenu = new ContextMenu(ContextMenu.i18nKey('Show progress bar'));
		progressBarMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showProgressBar_default = !grSet.showProgressBar_default;
			updateSeekbar();
		}, { is_checked: grSet.showProgressBar_default });
		progressBarMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showProgressBar_artwork = !grSet.showProgressBar_artwork;
			updateSeekbar();
		}, { is_checked: grSet.showProgressBar_artwork });
		progressBarMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showProgressBar_compact = !grSet.showProgressBar_compact;
			updateSeekbar();
		}, { is_checked: grSet.showProgressBar_compact });
		transportButtonDisplayMenu.append(progressBarMenu);

		// * SHOW PEAKMETER BAR * //
		const peakmeterBarMenu = new ContextMenu(ContextMenu.i18nKey('Show peakmeter bar'));
		peakmeterBarMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showPeakmeterBar_default = !grSet.showPeakmeterBar_default;
			updateSeekbar();
		}, { is_checked: grSet.showPeakmeterBar_default });
		peakmeterBarMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showPeakmeterBar_artwork = !grSet.showPeakmeterBar_artwork;
			updateSeekbar();
		}, { is_checked: grSet.showPeakmeterBar_artwork });
		peakmeterBarMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showPeakmeterBar_compact = !grSet.showPeakmeterBar_compact;
			updateSeekbar();
		}, { is_checked: grSet.showPeakmeterBar_compact });
		transportButtonDisplayMenu.append(peakmeterBarMenu);

		// * SHOW WAVEFORM BAR * //
		const waveformBarMenu = new ContextMenu(ContextMenu.i18nKey('Show waveform bar'));
		waveformBarMenu.appendItem(ContextMenu.i18nKey('Default'), () => {
			grSet.showWaveformBar_default = !grSet.showWaveformBar_default;
			updateSeekbar();
		}, { is_checked: grSet.showWaveformBar_default });
		waveformBarMenu.appendItem(ContextMenu.i18nKey('Artwork'), () => {
			grSet.showWaveformBar_artwork = !grSet.showWaveformBar_artwork;
			updateSeekbar();
		}, { is_checked: grSet.showWaveformBar_artwork });
		waveformBarMenu.appendItem(ContextMenu.i18nKey('Compact'), () => {
			grSet.showWaveformBar_compact = !grSet.showWaveformBar_compact;
			updateSeekbar();
		}, { is_checked: grSet.showWaveformBar_compact });
		transportButtonDisplayMenu.append(waveformBarMenu);

		cm.append(transportButtonDisplayMenu);
		cm.separator();

		// * BUTTON CONTROLS * //
		const buttonControlsMenu = new ContextMenu(ContextMenu.i18nKey('Controls'));
		const lowerBarArtistBtnControlsMenu = new ContextMenu(ContextMenu.i18nKey('Artist button action'));
		const lowerBarArtistBtnAction = [['Artist playlist', 'playlist'], ['Open website', 'website']];
		for (const type of lowerBarArtistBtnAction) {
			lowerBarArtistBtnControlsMenu.appendItem(ContextMenu.i18nKey(type[0]), ((type) => {
				grSet.lowerBarArtistBtnAction = type;
			}).bind(null, type[1]), { is_radio_checked: type[1] === grSet.lowerBarArtistBtnAction });
		}
		lowerBarArtistBtnControlsMenu.separator();

		const { websiteLabels, websiteValues } = WebsiteGenerateLinks(grCfg.customWebsiteLinks);
		const websites = websiteLabels.map((label, index) => [label, websiteValues[index]]);
		for (const website of websites) {
			lowerBarArtistBtnControlsMenu.appendItem(ContextMenu.rawLabel(website[0]), ((website) => {
				grSet.lowerBarArtistBtnWebsite = website;
			}).bind(null, website[1]), { is_radio_checked: website[1] === grSet.lowerBarArtistBtnWebsite });
		}
		buttonControlsMenu.append(lowerBarArtistBtnControlsMenu);
		const lowerBarAddTrackBtnControlsMenu = new ContextMenu(ContextMenu.i18nKey('Add tracks button'));
		const lowerBarAddTrackBtnControls = [['Selection', 'selection'], ['Nowplaying', 'nowplaying']];
		lowerBarAddTrackBtnControlsMenu.appendItem(ContextMenu.i18nKey('Add tracks playlist'), () => { grm.inputBox.addTracksPlaylist(); });
		lowerBarAddTrackBtnControlsMenu.separator();
		for (const action of lowerBarAddTrackBtnControls) {
			lowerBarAddTrackBtnControlsMenu.appendItem(ContextMenu.i18nKey(action[0]), ((action) => {
				grSet.addTracksButtonAction = action;
			}).bind(null, action[1]), { is_radio_checked: action[1] === grSet.addTracksButtonAction });
		}
		buttonControlsMenu.append(lowerBarAddTrackBtnControlsMenu);
		buttonControlsMenu.appendItem(ContextMenu.i18nKey('Switch to playlist when adding songs'), () => {
			grSet.addTracksPlaylistSwitch = !grSet.addTracksPlaylistSwitch;
		}, { is_checked: grSet.addTracksPlaylistSwitch });
		cm.append(buttonControlsMenu);
		cm.separator();

		// * STYLES - TRANSPORT BUTTONS * //
		const transportButtonStyleMenu = new ContextMenu(ContextMenu.i18nKey('Style buttons'));
		const transportButtonStyles = [
			['Default', 'default'],
			['Bevel', 'bevel'],
			['Inner', 'inner'],
			['Emboss', 'emboss'],
			['Minimal', 'minimal']
		];
		for (const style of transportButtonStyles) {
			transportButtonStyleMenu.appendItem(ContextMenu.i18nKey(style[0]), ((style) => {
				grSet.styleTransportButtons = style;
				grm.ui.setStyle('styleTransportButtons', style);
				grm.ui.updateStyle();
			}).bind(null, style[1]), { is_radio_checked: style[1] === grSet.styleTransportButtons });
		}
		cm.append(transportButtonStyleMenu);

		// * STYLES - VOLUME BAR * //
		const transportVolumeBarStyleMenu = new ContextMenu(ContextMenu.i18nKey('Style volume bar'));
		const transportVolumeBarStylesDesignMenu = new ContextMenu(ContextMenu.i18nKey('Design'));
		const transportVolumeBarStylesDesign = [['Default', 'default'], ['Rounded', 'rounded']];
		for (const design of transportVolumeBarStylesDesign) {
			transportVolumeBarStylesDesignMenu.appendItem(ContextMenu.i18nKey(design[0]), ((design) => {
				grSet.styleVolumeBarDesign = design;
				grm.ui.setStyle('styleVolumeBarDesign', design);
				grm.ui.updateStyle();
			}).bind(null, design[1]), { is_radio_checked: design[1] === grSet.styleVolumeBarDesign });
		}
		transportVolumeBarStyleMenu.append(transportVolumeBarStylesDesignMenu);

		const transportVolumeBarStylesBgMenu = new ContextMenu(ContextMenu.i18nKey('Background'));
		const transportVolumeBarStylesBg = [['Default', 'default'], ['Bevel', 'bevel'], ['Inner', 'inner']];
		for (const style of transportVolumeBarStylesBg) {
			transportVolumeBarStylesBgMenu.appendItem(ContextMenu.i18nKey(style[0]), ((style) => {
				grSet.styleVolumeBar = style;
				grm.ui.setStyle('styleVolumeBar', style);
				grm.ui.updateStyle();
			}).bind(null, style[1]), { is_radio_checked: style[1] === grSet.styleVolumeBar });
		}
		transportVolumeBarStyleMenu.append(transportVolumeBarStylesBgMenu);

		const transportVolumeBarStylesFillMenu = new ContextMenu(ContextMenu.i18nKey('Fill'));
		const transportVolumeBarStylesFill = [['Default', 'default'], ['Bevel', 'bevel'], ['Inner', 'inner']];
		for (const style of transportVolumeBarStylesFill) {
			transportVolumeBarStylesFillMenu.appendItem(ContextMenu.i18nKey(style[0]), ((style) => {
				grSet.styleVolumeBarFill = style;
				grm.ui.setStyle('styleVolumeBarFill', style);
				grm.ui.updateStyle();
			}).bind(null, style[1]), { is_radio_checked: style[1] === grSet.styleVolumeBarFill });
		}
		transportVolumeBarStyleMenu.append(transportVolumeBarStylesFillMenu);
		cm.append(transportVolumeBarStyleMenu);
	}

	/**
	 * Contains all seekbar ( progress bar, peakmeter bar and waveform bar ) top menu "Options" for quick access.
	 * Displayed when right clicking on the lower bar.
	 * @param {ContextMenu} cm - The context menu object.
	 */
	contextMenuSeekbar(cm) {
		const seekbar = [['Progress bar', 'progressbar'], ['Peakmeter bar', 'peakmeterbar'], ['Waveform bar', 'waveformbar']];
		for (const type of seekbar) {
			cm.appendItem(ContextMenu.i18nKey(type[0]), () => {
				grSet.seekbar = type[1];
				grm.ui.clearCache('metrics');
				grm.ui.setMainMetrics();
				grm.ui.setMainComponents('seekbar');
				grm.ui.setSeekbarRefresh();
				grm.button.createButtons(grm.ui.ww, grm.ui.wh);

				if (grSet.seekbar === 'peakmeterbar' && fb.IsPlaying) {
					grm.peakBar.startPeakmeter();
				} else {
					grm.peakBar.stopPeakmeter();
				}
				if (grSet.seekbar === 'waveformbar') grm.waveBar.updateBar();

				window.Repaint();
			}, { is_radio_checked: type[1] === grSet.seekbar });
		}

		// * PROGRESS BAR * //
		if (grSet.seekbar === 'progressbar') {
			cm.separator();
			const progressBarStyleMenu = new ContextMenu(ContextMenu.i18nKey('Style'));
			const progressBarStyleDesignMenu = new ContextMenu(ContextMenu.i18nKey('Design'));
			const progressBarStyleDesign = [['Default', 'default'], ['Rounded', 'rounded'], ['Lines', 'lines'], ['Blocks', 'blocks'], ['Dots', 'dots'], ['Thin', 'thin']];
			for (const design of progressBarStyleDesign) {
				progressBarStyleDesignMenu.appendItem(ContextMenu.i18nKey(design[0]), (() => {
					grSet.styleProgressBarDesign = design[1];
					grm.ui.setStyle('styleProgressBarDesign', design[1]);
					grm.ui.updateStyle();
				}).bind(null, design[1]), { is_radio_checked: design[1] === grSet.styleProgressBarDesign });
			}
			progressBarStyleMenu.append(progressBarStyleDesignMenu);

			const progressBarStyleBgMenu = new ContextMenu(ContextMenu.i18nKey('Background'));
			const progressBarStylesBg = [['Default', 'default'], ['Bevel', 'bevel'], ['Inner', 'inner']];
			for (const bg of progressBarStylesBg) {
				progressBarStyleBgMenu.appendItem(ContextMenu.i18nKey(bg[0]), (() => {
					grSet.styleProgressBar = bg[1];
					grm.ui.setStyle('styleProgressBar', bg[1]);
					grm.ui.updateStyle();
				}).bind(null, bg[1]), { is_radio_checked: bg[1] === grSet.styleProgressBar });
			}
			progressBarStyleMenu.append(progressBarStyleBgMenu);

			const progressBarStyleFillMenu = new ContextMenu(ContextMenu.i18nKey('Fill'));
			const progressBarStyleFill = [['Default', 'default'], ['Bevel', 'bevel'], ['Inner', 'inner'], ['Blend', 'blend']];
			for (const fill of progressBarStyleFill) {
				progressBarStyleFillMenu.appendItem(ContextMenu.i18nKey(fill[0]), (() => {
					grSet.styleProgressBarFill = fill[1];
					grm.ui.setStyle('styleProgressBarFill', fill[1]);
					grm.ui.updateStyle();
				}).bind(null, fill[1]), { is_radio_checked: fill[1] === grSet.styleProgressBarFill });
			}
			progressBarStyleMenu.append(progressBarStyleFillMenu);
			cm.append(progressBarStyleMenu);

			const progressBarSeekSpeedMenu = new ContextMenu(ContextMenu.i18nKey('Mouse wheel seek speed'));
			const progressBarSeekSpeed = [['  1 sec', 1], ['  2 sec', 2], ['  3 sec', 3], ['  4 sec', 4], ['  5 sec (default)', 5], ['  6 sec', 6], ['  7 sec', 7], ['  8 sec', 8], ['  9 sec', 9], ['10 sec', 10]];
			for (const sec of progressBarSeekSpeed) {
				progressBarSeekSpeedMenu.appendItem(ContextMenu.i18nKey(sec[0]), () => {
					grSet.progressBarWheelSeekSpeed = sec[1];
				}, { is_radio_checked: sec[1] === grSet.progressBarWheelSeekSpeed });
			}
			cm.append(progressBarSeekSpeedMenu);

			const progressBarRefreshMenu = new ContextMenu(ContextMenu.i18nKey('Refresh rate'));
			const progressBarRefresh = [['  1 fps ~ 1000 ms (very slow CPU)', FPS._1], ['  2 fps ~ 500 ms', FPS._2], ['  3 fps ~ 333 ms', FPS._3], ['  4 fps ~ 250 ms', FPS._4], ['  5 fps ~ 200 ms', FPS._5], ['  6 fps ~ 166 ms', FPS._6], ['  7 fps ~ 142 ms', FPS._7], ['  8 fps ~ 125 ms', FPS._8], ['  9 fps ~ 111 ms', FPS._9], ['10 fps ~ 100 ms', FPS._10], ['12 fps ~ 83 ms', FPS._12], ['15 fps ~ 67 ms', FPS._15], ['20 fps ~ 50 ms', FPS._20], ['25 fps ~ 40 ms', FPS._25], ['30 fps ~ 33 ms', FPS._30], ['45 fps ~ 22 ms', FPS._45], ['60 fps ~ 17 ms (very fast CPU)', FPS._60], ['Variable refresh rate (default)', 'variable']];
			for (const rate of progressBarRefresh) {
				progressBarRefreshMenu.appendItem(ContextMenu.i18nKey(rate[0]), () => {
					grSet.progressBarRefreshRate = rate[1];
					grm.ui.setSeekbarRefresh(rate[1]);
				}, { is_radio_checked: rate[1] === grSet.progressBarRefreshRate });
				if (rate[1] === FPS._60) progressBarRefreshMenu.separator();
			}
			cm.append(progressBarRefreshMenu);
		}
		// * PEAKMETER BAR * //
		else if (grSet.seekbar === 'peakmeterbar') {
			cm.separator();
			const peakmeterBarDesignMenu = new ContextMenu(ContextMenu.i18nKey('Style'));
			const peakmeterBarDesign = [['Horizontal', 'horizontal'], ['Horizontal center', 'horizontal_center'], ['Vertical', 'vertical']];
			for (const design of peakmeterBarDesign) {
				peakmeterBarDesignMenu.appendItem(ContextMenu.i18nKey(design[0]), () => {
					grSet.peakmeterBarDesign = design[1];
					grm.peakBar.on_size(grm.ui.ww, grm.ui.wh);
					window.Repaint();
				}, { is_radio_checked: design[1] === grSet.peakmeterBarDesign });
			}
			cm.append(peakmeterBarDesignMenu);

			if (grSet.peakmeterBarDesign === 'vertical') {
				const peakmeterBarVertSizeMenu = new ContextMenu(ContextMenu.i18nKey('Size'));
				const peakmeterBarVertSize = [['  0 px', 0], ['  2 px', 2], ['  4 px', 4], ['  6 px', 6], ['  8 px', 8], ['10 px', 10], [grSet.layout !== 'default' ? '12 px (default)' : '12 px', 12], ['14 px', 14], ['16 px', 16], ['18 px', 18], [grSet.layout !== 'default' ? '20 px' : '20 px (default)', 20], ['25 px', 25], ['30 px', 30], ['35 px', 35], ['40 px', 40], ['Minimum', 'min']];
				for (const size of peakmeterBarVertSize) {
					peakmeterBarVertSizeMenu.appendItem(ContextMenu.i18nKey(size[0]), () => {
						grSet.peakmeterBarVertSize = size[1];
						grm.ui.setMainComponents('seekbar');
						window.Repaint();
					}, { is_radio_checked: size[1] === grSet.peakmeterBarVertSize });
				}
				cm.append(peakmeterBarVertSizeMenu);

				const peakmeterBarVertDbRangeMenu = new ContextMenu(ContextMenu.i18nKey('Decibel range'));
				const peakmeterBarVertDbRange = [['2 to -20 db (default)', 220], ['2 to -15 db', 215], ['2 to -10 db', 210], ['3 to -20 db', 320], ['3 to -15 db', 315], ['3 to -10 db', 310], ['5 to -20 db', 520], ['5 to -15 db', 515], ['5 to -10 db', 510]];
				for (const range of peakmeterBarVertDbRange) {
					peakmeterBarVertDbRangeMenu.appendItem(ContextMenu.i18nKey(range[0]), () => {
						grSet.peakmeterBarVertDbRange = range[1];
						grm.ui.setMainComponents('seekbar');
						window.Repaint();
					}, { is_radio_checked: range[1] === grSet.peakmeterBarVertDbRange });
				}
				cm.append(peakmeterBarVertDbRangeMenu);
			}

			const peakmeterBarDisplayMenu = new ContextMenu(ContextMenu.i18nKey('Display'));
			if (grSet.peakmeterBarDesign === 'horizontal' || grSet.peakmeterBarDesign === 'horizontal_center') {
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show over bars'), () => {
					grSet.peakmeterBarOverBars = !grSet.peakmeterBarOverBars;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarOverBars });
				peakmeterBarDisplayMenu.separator();
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show outer bars'), () => {
					grSet.peakmeterBarOuterBars = !grSet.peakmeterBarOuterBars;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarOuterBars });
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show outer peaks'), () => {
					grSet.peakmeterBarOuterPeaks = !grSet.peakmeterBarOuterPeaks;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarOuterPeaks });
				peakmeterBarDisplayMenu.separator();
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show main bars'), () => {
					grSet.peakmeterBarMainBars = !grSet.peakmeterBarMainBars;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarMainBars });
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show main peaks'), () => {
					grSet.peakmeterBarMainPeaks = !grSet.peakmeterBarMainPeaks;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarMainPeaks });
				peakmeterBarDisplayMenu.separator();
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show middle bars'), () => {
					grSet.peakmeterBarMiddleBars = !grSet.peakmeterBarMiddleBars;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarMiddleBars });
			}

			peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show progress bar'), () => {
				grSet.peakmeterBarProgBar = !grSet.peakmeterBarProgBar;
				window.Repaint();
			}, { is_checked: grSet.peakmeterBarProgBar });

			if (grSet.peakmeterBarDesign === 'horizontal' || grSet.peakmeterBarDesign === 'horizontal_center') {
				peakmeterBarDisplayMenu.separator();
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show gaps'), () => {
					grSet.peakmeterBarGaps = !grSet.peakmeterBarGaps;
					grm.peakBar.on_size(grm.ui.ww, grm.ui.wh);
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarGaps });
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show grid'), () => {
					grSet.peakmeterBarGrid = !grSet.peakmeterBarGrid;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarGrid });
			}

			if (grSet.peakmeterBarDesign === 'vertical') {
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show peaks'), () => {
					grSet.peakmeterBarVertPeaks = !grSet.peakmeterBarVertPeaks;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarVertPeaks });
				peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show baseline'), () => {
					grSet.peakmeterBarVertBaseline = !grSet.peakmeterBarVertBaseline;
					window.Repaint();
				}, { is_checked: grSet.peakmeterBarVertBaseline });
			}

			peakmeterBarDisplayMenu.appendItem(ContextMenu.i18nKey(grSet.layout !== 'default' ? 'Show info (only available in Default layout)' : 'Show info'), () => {
				grSet.peakmeterBarInfo = !grSet.peakmeterBarInfo;
				window.Repaint();
			}, { is_checked: grSet.peakmeterBarInfo });

			cm.append(peakmeterBarDisplayMenu);

			const peakmeterBarSeekSpeedMenu = new ContextMenu(ContextMenu.i18nKey('Mouse wheel seek speed'));
			const peakmeterBarSeekSpeed = [['  1 sec', 1], ['  2 sec', 2], ['  3 sec', 3], ['  4 sec', 4], ['  5 sec (default)', 5], ['  6 sec', 6], ['  7 sec', 7], ['  8 sec', 8], ['  9 sec', 9], ['10 sec', 10]];
			for (const sec of peakmeterBarSeekSpeed) {
				peakmeterBarSeekSpeedMenu.appendItem(ContextMenu.i18nKey(sec[0]), () => {
					grSet.peakmeterBarWheelSeekSpeed = sec[1];
				}, { is_radio_checked: sec[1] === grSet.peakmeterBarWheelSeekSpeed });
			}
			cm.append(peakmeterBarSeekSpeedMenu);

			const peakmeterBarRefreshMenu = new ContextMenu(ContextMenu.i18nKey('Refresh rate'));
			const peakmeterBarRefresh = [['  1 fps ~ 1000 ms (very slow CPU)', FPS._1], ['  2 fps ~ 500 ms', FPS._2], ['  3 fps ~ 333 ms', FPS._3], ['  4 fps ~ 250 ms', FPS._4], ['  5 fps ~ 200 ms', FPS._5], ['  6 fps ~ 166 ms', FPS._6], ['  7 fps ~ 142 ms', FPS._7], ['  8 fps ~ 125 ms', FPS._8], ['  9 fps ~ 111 ms', FPS._9], ['10 fps ~ 100 ms', FPS._10], ['12 fps ~ 83 ms', FPS._12], ['15 fps ~ 67 ms', FPS._15], ['20 fps ~ 50 ms', FPS._20], ['25 fps ~ 40 ms', FPS._25], ['30 fps ~ 33 ms', FPS._30], ['45 fps ~ 22 ms', FPS._45], ['60 fps ~ 17 ms (very fast CPU)', FPS._60], ['Variable refresh rate (default)', 'variable']];
			for (const rate of peakmeterBarRefresh) {
				peakmeterBarRefreshMenu.appendItem(ContextMenu.i18nKey(rate[0]), () => {
					grSet.peakmeterBarRefreshRate = rate[1];
					if (rate[1] != 'variable') {
						this.audioWizard.SetMonitoringRefreshRate(rate[1]);
					}
					grm.ui.setSeekbarRefresh(rate[1]);
				}, { is_radio_checked: rate[1] === grSet.peakmeterBarRefreshRate });
				if (rate[1] === FPS._60) peakmeterBarRefreshMenu.separator();
			}
			cm.append(peakmeterBarRefreshMenu);
		}
		// * WAVEFORM BAR * //
		else if (grSet.seekbar === 'waveformbar') {
			cm.separator();
			const waveformBarAnalysisMenu = new ContextMenu(ContextMenu.i18nKey('Analysis'));
			const waveformBarAnalysis = [['RMS', 'rms'], ['RMS peak', 'rms_peak'], ['Sample Peak', 'sample_peak'], ['Waveform', 'waveform']];
			for (const type of waveformBarAnalysis) {
				waveformBarAnalysisMenu.appendItem(ContextMenu.i18nKey(type[0]), () => {
					grSet.waveformBarAnalysis = type[1];
					grm.waveBar.updateConfig({ preset: { analysisMode: type[1] } });
					grm.waveBar.updateBar();
					window.Repaint();
				}, {
					is_grayed_out: grSet.waveformBarMode === 'visualizer',
					is_radio_checked: type[1] === grSet.waveformBarAnalysis
					}
				);
			}
			waveformBarAnalysisMenu.separator();
			const waveformBarSaveModes = [['Save mode - always', 'always'], ['Save mode - library', 'library'], ['Save mode - never', 'never']];
			for (const mode of waveformBarSaveModes) {
				waveformBarAnalysisMenu.appendItem(ContextMenu.i18nKey(mode[0]), () => {
					grSet.waveformBarSaveMode = mode[1];
					grm.waveBar.updateConfig({ analysis: { saveMode: mode[1] } });
					grm.waveBar.updateBar();
					if (mode[1] === 'always') return;
					const key = mode[1] === 'library' ? 'waveformBarSaveModeLibrary' : 'waveformBarSaveModeNever';
					grm.msg.showPopupNotice('menu', key);
				}, { is_radio_checked: mode[1] === grSet.waveformBarSaveMode });
			}
			waveformBarAnalysisMenu.separator();
			waveformBarAnalysisMenu.appendItem(ContextMenu.i18nKey('Delete analysis files'), () => {
				const msg = grm.msg.getMessage('contextMenu', 'deleteWaveformBarCache');
				grm.msg.showPopup(false, false, msg, 'Yes', 'No', (confirmed) => {
					if (confirmed) grm.fman.deleteWaveformBarCache();
				});
			});
			waveformBarAnalysisMenu.separator();
			waveformBarAnalysisMenu.appendItem(ContextMenu.i18nKey('Auto-delete analysis files'), () => {
				grSet.waveformBarAutoDelete = !grSet.waveformBarAutoDelete;
				grm.waveBar.updateConfig({ analysis: { autoDelete: grSet.waveformBarAutoDelete } });
			}, { is_grayed_out: grSet.waveformBarMode === 'visualizer' });
			cm.append(waveformBarAnalysisMenu);
			waveformBarAnalysisMenu.separator();
			waveformBarAnalysisMenu.appendItem(ContextMenu.i18nKey('Show compatible extensions'), () => {
				fb.ShowPopupMessage(grm.waveBar.checkCompatibleFileExtensionReport().join(', '), `Mode: ${grm.waveBar.analysis.binaryMode}`);
			}, {
				is_grayed_out: grSet.waveformBarMode === 'visualizer'
			});
			waveformBarAnalysisMenu.separator();
			waveformBarAnalysisMenu.appendItem(ContextMenu.i18nKey('Visualizer during analysis'), () => {
				grSet.waveformBarFallbackAnalysis = !grSet.waveformBarFallbackAnalysis;
				grm.waveBar.updateConfig({ analysis: { visualizerFallbackAnalysis: grSet.waveformBarFallbackAnalysis } });
			}, {
				is_grayed_out: grSet.waveformBarMode === 'visualizer',
				is_checked: grSet.waveformBarFallbackAnalysis
			});
			waveformBarAnalysisMenu.appendItem(ContextMenu.i18nKey('Visualizer for incompatible files'), () => {
				grSet.waveformBarFallback = !grSet.waveformBarFallback;
				grm.waveBar.updateConfig({ analysis: { visualizerFallback: grSet.waveformBarFallback } });
			}, {
				is_grayed_out: grSet.waveformBarMode === 'visualizer',
				is_checked: grSet.waveformBarFallback
			});

			const waveformBarModeMenu = new ContextMenu(ContextMenu.i18nKey('Mode'));
			const waveformBarMode = [['Audio Wizard', 'audioWizard'], ['Visualizer', 'visualizer']];
			for (const mode of waveformBarMode) {
				const found = grm.waveBar.binaries[mode[1]];
				waveformBarModeMenu.appendItem(ContextMenu.i18nKey(mode[0] + (found ? '' : '\t(not found)')), () => {
					grSet.waveformBarMode = mode[1];
					grm.waveBar.updateConfig({ analysis: { binaryMode: grSet.waveformBarMode } });
					grm.waveBar.updateBar(true);
					window.Repaint();
				}, {
					is_grayed_out: !found,
					is_radio_checked: mode[1] === grSet.waveformBarMode
					}
				);
			}
			cm.append(waveformBarModeMenu);

			const waveformBarResolutionMenu = new ContextMenu(ContextMenu.i18nKey('Resolution'));
			const waveformBarResolution = [['Minimum', 1], ['Very low', 5], ['Low', 10], ['Balanced', 15], ['Standard (default)', 20], ['High', 50], ['Very high', 100]];
			for (const res of waveformBarResolution) {
				waveformBarResolutionMenu.appendItem(ContextMenu.i18nKey(res[0]), () => {
					grSet.waveformBarResolution = res[1];

					const handle = fb.GetNowPlaying();
					if (handle) {
						grm.waveBar.deleteWaveformFile(handle);
					}

					grm.waveBar.updateConfig({ analysis: { resolution: res[1] } });
					grm.waveBar.updateBar(true);
					window.Repaint();
				}, {
					is_radio_checked: res[1] === grSet.waveformBarResolution
					}
				);
			}
			cm.append(waveformBarResolutionMenu);

			const waveformBarDesignMenu = new ContextMenu(ContextMenu.i18nKey('Style'));
			const waveformBarDesign = [['Waveform', 'waveform'], ['Bars', 'bars'], ['Dots', 'dots'], ['Halfbars', 'halfbars']];
			for (const design of waveformBarDesign) {
				waveformBarDesignMenu.appendItem(ContextMenu.i18nKey(design[0]), () => {
					grSet.waveformBarDesign = design[1];
					grm.waveBar.updateConfig({ preset: { barDesign: design[1] } });
				}, { is_radio_checked: design[1] === grSet.waveformBarDesign });
			}
			cm.append(waveformBarDesignMenu);

			const waveformBarSizeMenu = new ContextMenu(ContextMenu.i18nKey('Size'));
			const waveformBarSizeWaveMenu = new ContextMenu(ContextMenu.i18nKey('Waveform'));
			const waveformBarSizeWave = [['1', 1], ['2', 2], ['3 (Default)', 3], ['4', 4], ['5', 5]];
			for (const size of waveformBarSizeWave) {
				waveformBarSizeWaveMenu.appendItem(ContextMenu.i18nKey(size[0]), () => {
					grSet.waveformBarSizeWave = size[1];
					grm.waveBar.updateConfig({ ui: { sizeWave: size[1] } });
					grm.waveBar.updateBar();
					window.Repaint();
				}, { is_radio_checked: size[1] === grSet.waveformBarSizeWave });
			}
			waveformBarSizeMenu.append(waveformBarSizeWaveMenu);
			const waveformBarSizeBarsMenu = new ContextMenu(ContextMenu.i18nKey('Bars'));
			const waveformBarSizeBars = [['1 (Default)', 1], ['2', 2], ['3', 3], ['4', 4], ['5', 5]];
			for (const size of waveformBarSizeBars) {
				waveformBarSizeBarsMenu.appendItem(ContextMenu.i18nKey(size[0]), () => {
					grSet.waveformBarSizeBars = size[1];
					grm.waveBar.updateConfig({ ui: { sizeBars: size[1] } });
					grm.waveBar.updateBar();
					window.Repaint();
				}, { is_radio_checked: size[1] === grSet.waveformBarSizeBars });
			}
			waveformBarSizeMenu.append(waveformBarSizeBarsMenu);
			const waveformBarSizeDotsMenu = new ContextMenu(ContextMenu.i18nKey('Dots'));
			const waveformBarSizeDots = [['1', 1], ['2 (Default)', 2], ['3', 3], ['4', 4], ['5', 5]];
			for (const size of waveformBarSizeDots) {
				waveformBarSizeDotsMenu.appendItem(ContextMenu.i18nKey(size[0]), () => {
					grSet.waveformBarSizeDots = size[1];
					grm.waveBar.updateConfig({ ui: { sizeDots: size[1] } });
					grm.waveBar.updateBar();
					window.Repaint();
				}, { is_radio_checked: size[1] === grSet.waveformBarSizeDots });
			}
			waveformBarSizeMenu.append(waveformBarSizeDotsMenu);
			const waveformBarSizeHalfMenu = new ContextMenu(ContextMenu.i18nKey('Halfbars'));
			const waveformBarSizeHalf = [['1', 1], ['2', 2], ['3', 3], ['4 (Default)', 4], ['5', 5]];
			for (const size of waveformBarSizeHalf) {
				waveformBarSizeHalfMenu.appendItem(ContextMenu.i18nKey(size[0]), () => {
					grSet.waveformBarSizeHalf = size[1];
					grm.waveBar.updateConfig({ ui: { sizeHalf: size[1] } });
					grm.waveBar.updateBar();
					window.Repaint();
				}, { is_radio_checked: size[1] === grSet.waveformBarSizeHalf });
			}
			waveformBarSizeMenu.append(waveformBarSizeHalfMenu);
			waveformBarSizeMenu.separator();
			waveformBarSizeMenu.appendItem(ContextMenu.i18nKey('Normalize width'), () => {
				grSet.waveformBarSizeNormalize = !grSet.waveformBarSizeNormalize;
				grm.waveBar.updateConfig({ ui: { sizeNormalizeWidth: grSet.waveformBarSizeNormalize } });
				grm.waveBar.updateBar();
				window.Repaint();
			}, { is_checked: grSet.waveformBarSizeNormalize });
			cm.append(waveformBarSizeMenu);

			const waveformBarDisplayMenu = new ContextMenu(ContextMenu.i18nKey('Display'));
			const waveformBarDisplay = [['Full', 'full'], ['Partial', 'partial']];
			for (const paint of waveformBarDisplay) {
				waveformBarDisplayMenu.appendItem(ContextMenu.i18nKey(paint[0]), () => {
					grSet.waveformBarPaint = paint[1];
					grm.waveBar.updateConfig({ preset: { paintMode: paint[1] } });
				}, { is_radio_checked: paint[1] === grSet.waveformBarPaint });
			}
			waveformBarDisplayMenu.separator();

			waveformBarDisplayMenu.appendItem(ContextMenu.i18nKey(`Prepaint${grSet.waveformBarPaint === 'full' ? '\t(partial only)' : ''}`), () => {
				grSet.waveformBarPrepaint = !grSet.waveformBarPrepaint;
				grm.waveBar.updateConfig({ preset: { prepaint: grSet.waveformBarPrepaint } });
			}, {
				is_grayed_out: grSet.waveformBarPaint === 'full',
				is_checked: grSet.waveformBarPrepaint
				}
			);

			const waveformBarPrepaintMenuDisabled = grSet.waveformBarPaint === 'full' || grSet.waveformBarMode === 'visualizer' || !grSet.waveformBarPrepaint;
			const waveformBarPrepaintMenu = new ContextMenu(ContextMenu.i18nKey('Prepaint front'), { is_grayed_out: waveformBarPrepaintMenuDisabled });
			const waveformBarPrepaint = [['  2 secs', 2], ['  5 secs', 5], ['10 secs', 10], ['     Full', Infinity]];
			for (const time of waveformBarPrepaint) {
				waveformBarPrepaintMenu.appendItem(ContextMenu.i18nKey(time[0]), () => {
					grSet.waveformBarPrepaintFront = time[1];
					grm.waveBar.updateConfig({ preset: { prepaintFront: time[1] } });
				}, {
					is_grayed_out: waveformBarPrepaintMenuDisabled,
					is_radio_checked: time[1] === grSet.waveformBarPrepaintFront
					}
				);
			}
			waveformBarDisplayMenu.append(waveformBarPrepaintMenu);
			waveformBarDisplayMenu.separator();

			waveformBarDisplayMenu.appendItem(ContextMenu.i18nKey('Animate'), () => {
				grSet.waveformBarAnimate = !grSet.waveformBarAnimate;
				grm.waveBar.updateConfig({ preset: { animate: grSet.waveformBarAnimate } });
			}, { is_checked: grSet.waveformBarAnimate });

			waveformBarDisplayMenu.appendItem(ContextMenu.i18nKey(`Use BPM${grSet.waveformBarPaint === 'full' && grSet.waveformBarMode !== 'visualizer' ? '\t(partial only)' : ''}`), () => {
				grSet.waveformBarBPM = !grSet.waveformBarBPM;
				grm.waveBar.updateConfig({ preset: { useBPM: grSet.waveformBarBPM } });
				}, {
					is_grayed_out: !(grSet.waveformBarPaint === 'partial' && grSet.waveformBarPrepaint || grSet.waveformBarMode === 'visualizer'),
					is_checked: grSet.waveformBarBPM
				}
			);

			waveformBarDisplayMenu.appendItem(ContextMenu.i18nKey('Invert halfbars'), () => {
				grSet.waveformBarInvertHalfbars = !grSet.waveformBarInvertHalfbars;
				grm.waveBar.updateConfig({ preset: { invertHalfbars: grSet.waveformBarInvertHalfbars } });
			}, { is_checked: grSet.waveformBarInvertHalfbars });
			waveformBarDisplayMenu.separator();

			waveformBarDisplayMenu.appendItem(ContextMenu.i18nKey('Show indicator'), () => {
				grSet.waveformBarIndicator = !grSet.waveformBarIndicator;
				grm.waveBar.updateConfig({ preset: { indicator: grSet.waveformBarIndicator } });
			}, { is_checked: grSet.waveformBarIndicator });
			cm.append(waveformBarDisplayMenu);

			const waveformBarWheelMenu = new ContextMenu(ContextMenu.i18nKey('Mouse wheel'));
			const waveformBarWheelSeekSpeedMenu = new ContextMenu(ContextMenu.i18nKey('Seek speed'));
			const waveformBarSeekSpeed = grSet.waveformBarWheelSeekType === 'percentage' ?
				[['  1%', 1], ['  2%', 2], ['  3%', 3], ['  4%', 4], ['  5% (default)', 5], ['  6%', 6], ['  7%', 7], ['  8%', 8], ['  9%', 9], ['10%', 10]] :
				[['  1 sec', 1], ['  2 sec', 2], ['  3 sec', 3], ['  4 sec', 4], ['  5 sec (default)', 5], ['  6 sec', 6], ['  7 sec', 7], ['  8 sec', 8], ['  9 sec', 9], ['10 sec', 10]];
			for (const sec of waveformBarSeekSpeed) {
				waveformBarWheelSeekSpeedMenu.appendItem(ContextMenu.i18nKey(sec[0]), () => {
					grSet.waveformBarWheelSeekSpeed = sec[1];
					grm.waveBar.updateConfig({ wheel: { seekSpeed: grSet.waveformBarWheelSeekSpeed } });
				}, { is_radio_checked: sec[1] === grSet.waveformBarWheelSeekSpeed });
			}
			waveformBarWheelMenu.append(waveformBarWheelSeekSpeedMenu);
			const waveformBarWheelSeekTypeMenu = new ContextMenu(ContextMenu.i18nKey('Seek type'));
			const waveformBarSeekType = [['Seconds', 'seconds'], ['Percentage', 'percentage']];
			for (const type of waveformBarSeekType) {
				waveformBarWheelSeekTypeMenu.appendItem(ContextMenu.i18nKey(type[0]), () => {
					grSet.waveformBarWheelSeekType = type[1];
					grm.waveBar.updateConfig({ wheel: { seekType: grSet.waveformBarWheelSeekType } });
				}, { is_radio_checked: type[1] === grSet.waveformBarWheelSeekType });
			}
			waveformBarWheelMenu.append(waveformBarWheelSeekTypeMenu);
			cm.append(waveformBarWheelMenu);

			const waveformBarRefreshMenuDisabled = !(grSet.waveformBarPaint === 'partial' && grSet.waveformBarPrepaint || grSet.waveformBarMode === 'visualizer');
			const waveformBarRefreshMenu = new ContextMenu(ContextMenu.i18nKey(`Refresh rate${grSet.waveformBarPaint === 'full' && grSet.waveformBarMode !== 'visualizer' ? '\t(partial only)' : ''}`), { is_grayed_out: waveformBarRefreshMenuDisabled });
			const waveformBarRefresh = [['  1 fps ~ 1000 ms (very slow CPU)', FPS._1], ['  2 fps ~ 500 ms', FPS._2], ['  3 fps ~ 333 ms', FPS._3], ['  4 fps ~ 250 ms', FPS._4], ['  5 fps ~ 200 ms', FPS._5], ['  6 fps ~ 166 ms', FPS._6], ['  7 fps ~ 142 ms', FPS._7], ['  8 fps ~ 125 ms', FPS._8], ['  9 fps ~ 111 ms', FPS._9], ['10 fps ~ 100 ms', FPS._10], ['12 fps ~ 83 ms', FPS._12], ['15 fps ~ 67 ms', FPS._15], ['20 fps ~ 50 ms', FPS._20], ['25 fps ~ 40 ms', FPS._25], ['30 fps ~ 33 ms', FPS._30], ['45 fps ~ 22 ms', FPS._45], ['60 fps ~ 17 ms (very fast CPU)', FPS._60], ['Variable refresh rate (default)', 'variable']];
			for (const rate of waveformBarRefresh) {
				waveformBarRefreshMenu.appendItem(ContextMenu.i18nKey(rate[0]), () => {
					grSet.waveformBarRefreshRate = rate[1];
					grm.waveBar.updateConfig({ ui: { refreshRate: rate[1] === 'variable' ? FPS._5 : rate[1] } });
					grm.ui.setSeekbarRefresh(rate[1]);
				}, {
					is_grayed_out: waveformBarRefreshMenuDisabled,
					is_radio_checked: rate[1] === grSet.waveformBarRefreshRate
					}
				);
				if (rate[1] === FPS._60) waveformBarRefreshMenu.separator();
			}
			cm.append(waveformBarRefreshMenu);
		}
	}
	// #endregion
}
