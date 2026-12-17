// Name shown in the app bar. Production keeps "Meteor"; the CI build (npm run build -- --mode ci) is shared by the
// preproduction and the PR environments, which are told apart by their host name (preprod.…, pr-<number>.…).
export function brandName(mode, hostname) {
    if (mode !== 'ci') {
        return 'Meteor'
    }
    const pullRequest = /^pr-(\d+)\./.exec(hostname)
    if (pullRequest) {
        return `Meteor PR-${pullRequest[1]}`
    }
    if (hostname.startsWith('preprod.')) {
        return 'Meteor pré-prod'
    }
    return 'Meteor CI'
}
