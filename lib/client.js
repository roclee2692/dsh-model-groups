window.__ModuleLoader__.load({ id: 'dsh-model-groups', factory(require) {
  const React = require('react');
  const h = React.createElement;
  function manufacturer(id) {
    const s = String(id).toLowerCase();
    for (const [pattern, label] of [
      [/^deepseek/, 'DeepSeek'], [/^sensenova/, '商汤 SenseNova'],
      [/^(qwen|qwq)/, '阿里云 Qwen'], [/^(doubao|seed)/, '字节跳动 Doubao'],
      [/^glm/, '智谱 GLM'], [/^kimi/, '月之暗面 Kimi'], [/^minimax/, 'MiniMax'],
      [/^(gpt|o[134]-|chatgpt)/, 'OpenAI'], [/^claude/, 'Anthropic'],
      [/^gemini/, 'Google'], [/^hy\d|^hunyuan/, '腾讯 Hunyuan'], [/^mimo/, '小米 MiMo']
    ]) if (pattern.test(s)) return label;
    return '其他 / 平台路由';
  }
  function buckets(group) {
    const result = new Map();
    for (const model of group.models) {
      const label = manufacturer(model.id);
      if (!result.has(label)) result.set(label, []);
      result.get(label).push(model);
    }
    return [...result];
  }
  const css = `
  .dsh-mg-trigger{color:inherit;background:transparent;border:0;font:inherit;cursor:pointer;padding:8px}
  .dsh-mg-dialog{box-sizing:border-box;width:min(560px,calc(100vw - 32px));max-height:75dvh;overflow:auto;border:1px solid #7180aa;border-radius:16px;padding:20px;background:#172342;color:#eef2ff;box-shadow:0 16px 60px #0008;font:14px/1.5 system-ui;text-align:left}
  .dsh-mg-dialog::backdrop{background:#0004}.dsh-mg-dialog button,.dsh-mg-dialog select{font:inherit;color:inherit;background:#263759;border:1px solid #7180aa;border-radius:8px;padding:8px;cursor:pointer}
  .dsh-mg-dialog button:focus-visible,.dsh-mg-dialog summary:focus-visible{outline:2px solid #9cf;outline-offset:2px}
  .dsh-mg-dialog header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}
  .dsh-mg-dialog details{margin:8px 0}.dsh-mg-dialog summary{cursor:pointer;padding:8px;border-radius:8px;background:#243251}
  .dsh-mg-dialog details details{margin-left:12px}.dsh-mg-model{display:block;width:100%;text-align:left;margin:6px 0;overflow-wrap:anywhere}
  .dsh-mg-model[aria-pressed=true]{outline:2px solid #9cf}.dsh-mg-hint{color:#bdc8e5;font-size:12px}.dsh-mg-error{color:#ffb6b6;white-space:pre-wrap}.dsh-mg-dialog button:disabled{opacity:.5;cursor:wait}
  `;
  function ModelPicker({ directory, load, select, available, locked }) {
    const state = React.useSyncExternalStore(fn => directory.subscribe(fn), () => directory.getSnapshot());
    const dialog = React.useRef(null);
    const [error, setError] = React.useState('');
    const [pending, setPending] = React.useState(false);
    const currentGroup = state.groups.find(g => g.id === state.current?.provider);
    const currentModel = currentGroup?.models.find(m => m.id === state.current?.model);
    const busy = pending || locked || state.status === 'selecting';
    const choose = async selection => {
      setPending(true); setError('');
      try {
        const ok = await select(selection);
        if (!ok) throw new Error('模型切换失败，原选择已保留。请检查服务端错误。');
      } catch (e) { setError(e.message); }
      finally { setPending(false); }
    };
    const modelButton = (group, model) => h('button', {
      key: model.id, type: 'button', className:'dsh-mg-model', disabled: busy,
      'data-provider': group.id, 'data-model': model.id,
      'aria-pressed': state.current?.provider === group.id && state.current?.model === model.id,
      onClick: () => choose({ provider:group.id, model:model.id,
        ...(model.reasoning?.defaultEffort === undefined ? {} : {reasoningEffort:model.reasoning.defaultEffort}) })
    }, model.name, h('div',{className:'dsh-mg-hint'}, `${group.name} · ${model.id}`));
    return h(React.Fragment, null,
      h('button', {type:'button',className:'dsh-mg-trigger','aria-haspopup':'dialog',disabled:!available || locked,
        onClick:()=>{setError('');load();dialog.current.showModal();}},
        `${currentModel?.name || state.current?.model || '选择模型'} ▾`),
      h('dialog',{ref:dialog,className:'dsh-mg-dialog','aria-label':'按平台和厂家选择模型',onClick:e=>{if(e.target===dialog.current) { const r=dialog.current.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.current.close(); }}},
        h('header',null,h('strong',null,'模型 · 平台 / 厂家'),h('button',{type:'button',onClick:()=>dialog.current.close()},'关闭')),
        h('p',{className:'dsh-mg-hint'},'分组只改变显示，不改变 API 平台和模型路由。目录可见不代表已通过调用测试。'),
        state.status==='loading' && h('p',{role:'status'},'加载模型目录…'),
        (error || state.error) && h('p',{role:'alert',className:'dsh-mg-error'},error || state.error),
        (state.failures || []).map(f=>h('p',{key:f.id,role:'alert',className:'dsh-mg-error'},`${f.name}: ${f.message}`)),
        h('button',{type:'button',disabled:busy,onClick:load},'刷新目录'),
        currentModel?.reasoning && h('label',{style:{display:'block',margin:'12px 0'}},'思考等级 ',h('select',{
          'aria-label':'思考等级',disabled:busy,value:state.current?.reasoningEffort ?? currentModel.reasoning.defaultEffort ?? '',
          onChange:e=>choose({provider:state.current.provider,model:state.current.model,...(e.target.value ? {reasoningEffort:e.target.value} : {})})
        },currentModel.reasoning.defaultEffort===undefined && h('option',{value:''},'平台默认'),
          currentModel.reasoning.efforts.map(e=>h('option',{key:e.id,value:e.id},e.name)))),
        state.groups.map(group=>h('details',{key:group.id,open:state.current?.provider===group.id},
          h('summary',null,`${group.name}（${group.models.length}）`),
          buckets(group).map(([label,models])=>h('details',{key:label,open:models.some(m=>state.current?.provider===group.id&&state.current?.model===m.id)},
            h('summary',null,`${label}（${models.length}）`), models.map(m=>modelButton(group,m)))))),
        state.status==='ready' && state.groups.length===0 && h('p',null,'尚无模型。请在设置 → 模型配置 API 平台。')
      )
    );
  }
  const inject = ['slots','modelDirectories','sessions'];
  function apply(ctx) {
    ctx.effect(()=>{const style=document.createElement('style');style.textContent=css;document.head.append(style);return ()=>style.remove();},'model-groups-style');
    ctx.slots.inject('conversation.input.model',()=>ctx.slots.register({name:'conversation.input.model',priority:-10,inject(sessionId){
      const directory=ctx.modelDirectories.directoryFor(sessionId);
      const available=ctx.sessions.subagentAddress(sessionId)===undefined;
      return {available,directory:directory.store,load:()=>{if(available) directory.load().catch(()=>{});},
        select:selection=>available ? directory.select(selection).then(()=>true,()=>false) : Promise.resolve(false)};
    }},ModelPicker));
  }
  return {inject,apply,manufacturer,buckets,ModelPicker};
}});
