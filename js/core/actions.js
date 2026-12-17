// Tên mỗi thao tác khớp với data-action trên nút trong index.html.

const actionsByName = {
  showTerrain() {
    toggle(this, ground)
  },
  showHomes() {
    toggle(this, houses)
  },
  showTraffic() {
    toggle(this, traffic)
  },
  switchSound() {
    switchSound(this)
  },
  showcase() {
    showcase()
  },
  showLots() {
    showSites = !showSites;
    this.setAttribute('aria-pressed', showSites);
    render()
  },
  survey() {
    surveyOn=!surveyOn
    this.setAttribute('aria-pressed',surveyOn)
    render()
  },
  exportTerrain() {
    saveLayer(ground)
  },
  exportHomes() {
    saveLayer(houses)
  },
  parliament() {
    readPlace(0)
  },
  institutions() {
    readPlace(1)
  },
  mountainView() {
    mountainView()
  },
  nextSun() {
    nextSun()
  },
  sailPacket() {
    sailPacket()
  },
  leavePlace() {
    leavePlace()
  },
  previousPlace() {
    changePlace(-1)
  },
  nextPlace() {
    changePlace(1)
  },
  wideMap() {
    wideMap()
  },
  districtView() {
    districtView()
  },
  gateView() {
    gateView()
  },
  harborView() {
    harborView()
  },
  startVisit() {
    startVisit()
  },
  menu() {
    menu()
  },
  removeHouse() {
    place(null)
  },
  closeLot() {
    selectLot(null)
  },
  openMail() {
    openSocial(openLot, 'mail')
  },
  openWall() {
    openSocial(openLot, 'wall')
  },
  leaveVisit() {
    leaveVisit()
  },
  inspectHouse() {
    foldWall(true)
  },
  openRadio() {
    radioToggle.click()
  },
  showWall() {
    foldWall(false)
  },
  closeMail() {
    social.close()
  },
  mailTab() {
    channel('mail')
  },
  wallTab() {
    channel('wall')
  }
};

function bindControls() {
  for (const button of document.querySelectorAll("[data-action]")) {
    button.addEventListener("click", actionsByName[button.dataset.action]);
  }
  document.getElementById("writeNote").addEventListener("submit", saveNote);
}
