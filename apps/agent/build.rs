use std::{
    path::PathBuf,
    process::Command,
};

fn main() {
    let manifest_dir = PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").unwrap());
    let admin_ui_dir = manifest_dir.join("../admin-ui");
    let admin_dist_index = admin_ui_dir.join("dist/index.html");

    println!("cargo:rerun-if-changed={}", admin_ui_dir.join("index.html").display());
    println!("cargo:rerun-if-changed={}", admin_ui_dir.join("src").display());

    if admin_dist_index.exists() {
        return;
    }

    let status = Command::new("pnpm")
        .args(["--dir", admin_ui_dir.to_str().unwrap(), "build"])
        .status()
        .expect("failed to invoke pnpm build for admin-ui");

    if !status.success() {
        panic!("admin-ui build failed while preparing embedded assets");
    }
}
